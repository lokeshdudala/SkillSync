const Job = require('../models/Job');
const Company = require('../models/Company');
const Application = require('../models/Application');

// @desc    Post a new job
// @route   POST /api/jobs
// @access  Private (Recruiter/Admin)
const postJob = async (req, res) => {
  try {
    const { title, companyId, description, salary, location, experience, jobType, skills, deadline } = req.body;

    if (!title || !companyId || !description) {
      return res.status(400).json({ message: 'Title, companyId, and description are required' });
    }

    // Verify company exists and belongs to recruiter (unless admin)
    const company = await Company.findById(companyId);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    if (company.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to post jobs for this company' });
    }

    // Convert skills to array if it is a comma-separated string
    let skillsArray = [];
    if (skills) {
      if (Array.isArray(skills)) {
        skillsArray = skills;
      } else {
        skillsArray = skills.split(',').map((s) => s.trim());
      }
    }

    const job = await Job.create({
      title,
      companyId,
      description,
      salary,
      location,
      experience,
      jobType: jobType || 'Full-time',
      skills: skillsArray,
      deadline,
      postedBy: req.user._id
    });

    res.status(201).json(job);
  } catch (error) {
    console.error('Post job error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all jobs (with optional search & filters)
// @route   GET /api/jobs
// @access  Public
const getJobs = async (req, res) => {
  try {
    const { search, location, jobType, experience, companyId } = req.query;

    let query = {};

    // Filter by company if specified
    if (companyId) {
      query.companyId = companyId;
    }

    // Search keyword in title, description
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by location
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    // Filter by jobType
    if (jobType) {
      query.jobType = jobType;
    }

    // Filter by experience if provided
    if (experience) {
      query.experience = { $regex: experience, $options: 'i' };
    }

    // Populate company information
    const jobs = await Job.find(query)
      .populate('companyId', 'companyName location logo website')
      .populate('postedBy', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.json(jobs);
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get job by ID
// @route   GET /api/jobs/:id
// @access  Public
const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('companyId', 'companyName description website location logo')
      .populate('postedBy', 'firstName lastName email phone');

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    res.json(job);
  } catch (error) {
    console.error('Get job by id error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update job details
// @route   PUT /api/jobs/:id
// @access  Private (Recruiter/Admin)
const updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Verify authorized user
    if (job.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to update this job' });
    }

    job.title = req.body.title || job.title;
    job.description = req.body.description || job.description;
    job.salary = req.body.salary !== undefined ? req.body.salary : job.salary;
    job.location = req.body.location !== undefined ? req.body.location : job.location;
    job.experience = req.body.experience !== undefined ? req.body.experience : job.experience;
    job.jobType = req.body.jobType || job.jobType;
    job.deadline = req.body.deadline || job.deadline;

    if (req.body.skills) {
      if (Array.isArray(req.body.skills)) {
        job.skills = req.body.skills;
      } else {
        job.skills = req.body.skills.split(',').map((s) => s.trim());
      }
    }

    const updatedJob = await job.save();
    res.json(updatedJob);
  } catch (error) {
    console.error('Update job error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete job
// @route   DELETE /api/jobs/:id
// @access  Private (Recruiter/Admin)
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Verify authorized user
    if (job.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to delete this job' });
    }

    // Delete related applications
    await Application.deleteMany({ jobId: req.params.id });

    // Delete job
    await Job.findByIdAndDelete(req.params.id);

    res.json({ message: 'Job and related applications deleted successfully' });
  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  postJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob
};
