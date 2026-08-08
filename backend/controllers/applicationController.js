const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');
const {
  sendApplicationSubmittedEmail,
  sendApplicationAcceptedEmail,
  sendApplicationRejectedEmail
} = require('../utils/sendEmail');

// @desc    Apply for a job
// @route   POST /api/application/apply
// @access  Private (Candidate)
const applyJob = async (req, res) => {
  try {
    const { jobId } = req.body;

    if (!jobId) {
      return res.status(400).json({ message: 'jobId is required' });
    }

    // Verify job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Check if already applied
    const alreadyApplied = await Application.findOne({
      jobId,
      candidateId: req.user._id
    });
    if (alreadyApplied) {
      return res.status(400).json({ message: 'You have already applied for this job' });
    }

    // Determine resume path
    let resumePath = '';
    if (req.file) {
      resumePath = `/uploads/${req.file.filename}`;
    } else if (req.user.resume) {
      resumePath = req.user.resume;
    } else {
      return res.status(400).json({
        message: 'Please upload a resume or add one to your profile before applying'
      });
    }

    const application = await Application.create({
      jobId,
      candidateId: req.user._id,
      resume: resumePath
    });

    // Send confirmation email in background
    const populatedApp = await Application.findById(application._id)
      .populate('candidateId', 'firstName lastName email')
      .populate({
        path: 'jobId',
        select: 'title',
        populate: { path: 'companyId', select: 'companyName' }
      });
    if (populatedApp) {
      sendApplicationSubmittedEmail(
        populatedApp.candidateId.email,
        `${populatedApp.candidateId.firstName} ${populatedApp.candidateId.lastName}`,
        populatedApp.jobId.title,
        populatedApp.jobId.companyId?.companyName || 'SkillSync Employer'
      ).catch(err => console.error('Error sending application confirmation email:', err));
    }

    res.status(201).json(application);
  } catch (error) {
    console.error('Apply job error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get applications (Candidates see theirs; Recruiters see candidates applying to their jobs)
// @route   GET /api/application
// @access  Private (Candidate/Recruiter/Admin)
const getApplications = async (req, res) => {
  try {
    const { jobId } = req.query;

    if (req.user.role === 'Candidate') {
      // Return applications for this candidate
      const applications = await Application.find({ candidateId: req.user._id })
        .populate({
          path: 'jobId',
          populate: { path: 'companyId', select: 'companyName logo location' }
        })
        .sort({ createdAt: -1 });
      return res.json(applications);
    } else if (req.user.role === 'Recruiter') {
      // Return applications for recruiter's jobs
      let query = {};
      if (jobId) {
        // Fetch candidates for specific job
        const job = await Job.findById(jobId);
        if (!job) {
          return res.status(404).json({ message: 'Job not found' });
        }
        if (job.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
          return res.status(403).json({ message: 'Not authorized to view applications for this job' });
        }
        query = { jobId };
      } else {
        // Fetch all jobs by this recruiter, then find applications
        const myJobs = await Job.find({ postedBy: req.user._id });
        const myJobIds = myJobs.map(job => job._id);
        query = { jobId: { $in: myJobIds } };
      }

      const applications = await Application.find(query)
        .populate({
          path: 'jobId',
          select: 'title companyId location',
          populate: { path: 'companyId', select: 'companyName logo' }
        })
        .populate('candidateId', 'firstName lastName email phone skills education experience profileImage')
        .sort({ createdAt: -1 });

      return res.json(applications);
    } else if (req.user.role === 'Admin') {
      // Admins see everything
      const applications = await Application.find()
        .populate({
          path: 'jobId',
          populate: { path: 'companyId', select: 'companyName logo' }
        })
        .populate('candidateId', 'firstName lastName email phone')
        .sort({ createdAt: -1 });
      return res.json(applications);
    }

    res.status(400).json({ message: 'Invalid role request' });
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update application status (Accept/Reject)
// @route   PUT /api/application/:id
// @access  Private (Recruiter/Admin)
const updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!['Pending', 'Accepted', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid application status value' });
    }

    const application = await Application.findById(req.params.id).populate('jobId');

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Verify authorized recruiter (owner of job)
    if (application.jobId.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to change status for this application' });
    }

    application.status = status;
    await application.save();

    // Send status update email notification in background
    const populatedApp = await Application.findById(application._id)
      .populate('candidateId', 'firstName lastName email')
      .populate({
        path: 'jobId',
        select: 'title',
        populate: { path: 'companyId', select: 'companyName' }
      });
    if (populatedApp) {
      const candidateName = `${populatedApp.candidateId.firstName} ${populatedApp.candidateId.lastName}`;
      const jobTitle = populatedApp.jobId.title;
      const companyName = populatedApp.jobId.companyId?.companyName || 'SkillSync Employer';

      if (status === 'Accepted') {
        sendApplicationAcceptedEmail(populatedApp.candidateId.email, candidateName, jobTitle, companyName)
          .catch(err => console.error('Error sending acceptance email:', err));
      } else if (status === 'Rejected') {
        sendApplicationRejectedEmail(populatedApp.candidateId.email, candidateName, jobTitle, companyName)
          .catch(err => console.error('Error sending rejection email:', err));
      }
    }

    res.json(application);
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete application
// @route   DELETE /api/application/:id
// @access  Private (Candidate/Recruiter/Admin)
const deleteApplication = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id).populate('jobId');

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    // Check authority: candidate who applied, recruiter who owns job, or admin
    const isCandidate = application.candidateId.toString() === req.user._id.toString();
    const isRecruiter = application.jobId.postedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'Admin';

    if (!isCandidate && !isRecruiter && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to delete this application' });
    }

    await Application.findByIdAndDelete(req.params.id);
    res.json({ message: 'Application deleted/retracted successfully' });
  } catch (error) {
    console.error('Delete application error:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  applyJob,
  getApplications,
  updateApplicationStatus,
  deleteApplication
};
