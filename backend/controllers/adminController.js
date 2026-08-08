const User = require('../models/User');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');
const { sendRecruiterCreatedEmail } = require('../utils/sendEmail');

// @desc    Get dashboard metrics/analytics
// @route   GET /api/admin/analytics
// @access  Private (Admin)
const getDashboardAnalytics = async (req, res) => {
  try {
    const candidatesCount = await User.countDocuments({ role: 'Candidate' });
    const recruitersCount = await User.countDocuments({ role: 'Recruiter' });
    const totalCompanies = await Company.countDocuments();
    const totalJobs = await Job.countDocuments();
    const totalApplications = await Application.countDocuments();

    // Fetch some recent activities
    const recentJobs = await Job.find()
      .populate('companyId', 'companyName')
      .sort({ createdAt: -1 })
      .limit(5);

    const recentUsers = await User.find()
      .select('firstName lastName email role createdAt')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      metrics: {
        candidates: candidatesCount,
        recruiters: recruitersCount,
        companies: totalCompanies,
        jobs: totalJobs,
        applications: totalApplications
      },
      recentJobs,
      recentUsers
    });
  } catch (error) {
    console.error('Admin analytics error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all users (Candidates & Recruiters)
// @route   GET /api/admin/users
// @access  Private (Admin)
const getAllUsers = async (req, res) => {
  try {
    const { role } = req.query;
    let query = {};
    if (role) {
      query.role = role;
    }

    const users = await User.find(query).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    console.error('Admin get users error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete user account (including associated entities)
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role === 'Admin') {
      return res.status(400).json({ message: 'Cannot delete an Admin account' });
    }

    if (user.role === 'Recruiter') {
      // Find companies owned by recruiter
      const companies = await Company.find({ ownerId: user._id });
      const companyIds = companies.map(c => c._id);

      // Delete jobs posted by recruiter or under their companies
      const jobs = await Job.find({ 
        $or: [{ postedBy: user._id }, { companyId: { $in: companyIds } }] 
      });
      const jobIds = jobs.map(j => j._id);

      // Delete applications for those jobs
      await Application.deleteMany({ jobId: { $in: jobIds } });

      // Delete the jobs
      await Job.deleteMany({ _id: { $in: jobIds } });

      // Delete the companies
      await Company.deleteMany({ _id: { $in: companyIds } });

    } else if (user.role === 'Candidate') {
      // Delete applications made by this candidate
      await Application.deleteMany({ candidateId: user._id });
    }

    // Delete the user
    await User.findByIdAndDelete(req.params.id);

    res.json({ message: `User and all associated data deleted successfully` });
  } catch (error) {
    console.error('Admin delete user error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a user account (Admin registers recruiter/candidate)
// @route   POST /api/admin/users
// @access  Private (Admin)
const createUser = async (req, res) => {
  try {
    const { firstName, lastName, email, password, phone, role } = req.body;

    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ message: 'First name, last name, email, and password are required' });
    }

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    const user = await User.create({
      firstName,
      lastName,
      email,
      password,
      phone,
      role: role || 'Recruiter'
    });

    if (user) {
      // If role is Recruiter, send the recruiter created email notification
      if (user.role === 'Recruiter') {
        sendRecruiterCreatedEmail(user.email, `${user.firstName} ${user.lastName}`, password)
          .catch(err => console.error('Error sending recruiter creation email:', err));
      }

      res.status(201).json({
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        role: user.role
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    console.error('Admin create user error:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDashboardAnalytics,
  getAllUsers,
  deleteUser,
  createUser
};
