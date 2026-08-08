const Company = require('../models/Company');
const Job = require('../models/Job');

// @desc    Register a new company
// @route   POST /api/company
// @access  Private (Recruiter)
const registerCompany = async (req, res) => {
  try {
    const { companyName, description, website, location } = req.body;

    if (!companyName) {
      return res.status(400).json({ message: 'Company name is required' });
    }

    // Check if company already registered
    const companyExists = await Company.findOne({ companyName });
    if (companyExists) {
      return res.status(400).json({ message: 'Company already registered' });
    }

    let logoPath = '';
    if (req.file) {
      logoPath = `/uploads/${req.file.filename}`;
    }

    const company = await Company.create({
      companyName,
      description,
      website,
      location,
      logo: logoPath,
      ownerId: req.user._id
    });

    res.status(201).json(company);
  } catch (error) {
    console.error('Register company error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all companies (or filtered by recruiter)
// @route   GET /api/company
// @access  Private (Recruiter/Admin/Candidate)
const getCompanies = async (req, res) => {
  try {
    let query = {};
    
    // If Recruiter, fetch their companies only. If Candidate or Admin, show all.
    if (req.user.role === 'Recruiter') {
      query = { ownerId: req.user._id };
    }

    const companies = await Company.find(query).populate('ownerId', 'firstName lastName email');
    res.json(companies);
  } catch (error) {
    console.error('Get companies error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get company by ID
// @route   GET /api/company/:id
// @access  Public
const getCompanyById = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id).populate('ownerId', 'firstName lastName email');

    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    res.json(company);
  } catch (error) {
    console.error('Get company by id error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update company details
// @route   PUT /api/company/:id
// @access  Private (Recruiter)
const updateCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);

    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    // Check if user is the company owner
    if (company.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to update this company' });
    }

    company.companyName = req.body.companyName || company.companyName;
    company.description = req.body.description !== undefined ? req.body.description : company.description;
    company.website = req.body.website !== undefined ? req.body.website : company.website;
    company.location = req.body.location !== undefined ? req.body.location : company.location;

    if (req.file) {
      company.logo = `/uploads/${req.file.filename}`;
    }

    const updatedCompany = await company.save();
    res.json(updatedCompany);
  } catch (error) {
    console.error('Update company error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete company
// @route   DELETE /api/company/:id
// @access  Private (Recruiter/Admin)
const deleteCompany = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);

    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    // Check owner
    if (company.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      return res.status(403).json({ message: 'Not authorized to delete this company' });
    }

    // Delete associated jobs first
    await Job.deleteMany({ companyId: req.params.id });

    // Delete company
    await Company.findByIdAndDelete(req.params.id);

    res.json({ message: 'Company and associated jobs deleted successfully' });
  } catch (error) {
    console.error('Delete company error:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  registerCompany,
  getCompanies,
  getCompanyById,
  updateCompany,
  deleteCompany
};
