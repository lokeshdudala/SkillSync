const express = require('express');
const router = express.Router();
const {
  registerCompany,
  getCompanies,
  getCompanyById,
  updateCompany,
  deleteCompany
} = require('../controllers/companyController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Public route to view company info
router.get('/:id', getCompanyById);

// Routes requiring authentication
router.use(protect);

// Recruiters or Admins can register/list companies
router.route('/')
  .post(authorizeRoles('Recruiter', 'Admin'), upload.single('logo'), registerCompany)
  .get(getCompanies);

// Recruiters or Admins can update/delete companies
router.route('/:id')
  .put(authorizeRoles('Recruiter', 'Admin'), upload.single('logo'), updateCompany)
  .delete(authorizeRoles('Recruiter', 'Admin'), deleteCompany);

module.exports = router;
