const express = require('express');
const router = express.Router();
const {
  postJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob
} = require('../controllers/jobController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// Public routes
router.get('/', getJobs);
router.get('/:id', getJobById);

// Routes requiring authentication
router.use(protect);

// Recruiters or Admins can post jobs
router.post('/', authorizeRoles('Recruiter', 'Admin'), postJob);

// Recruiters or Admins can update/delete jobs
router.route('/:id')
  .put(authorizeRoles('Recruiter', 'Admin'), updateJob)
  .delete(authorizeRoles('Recruiter', 'Admin'), deleteJob);

module.exports = router;
