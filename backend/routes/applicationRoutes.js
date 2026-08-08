const express = require('express');
const router = express.Router();
const {
  applyJob,
  getApplications,
  updateApplicationStatus,
  deleteApplication
} = require('../controllers/applicationController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// All routes require authentication
router.use(protect);

// Apply for a job (Candidate only) with resume upload support
router.post('/apply', authorizeRoles('Candidate'), upload.single('resume'), applyJob);

// Retrieve applications (filtered for each role)
router.get('/', getApplications);

// Update status (Recruiter/Admin)
router.put('/:id', authorizeRoles('Recruiter', 'Admin'), updateApplicationStatus);

// Delete/retract application
router.delete('/:id', deleteApplication);

module.exports = router;
