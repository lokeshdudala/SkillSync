const express = require('express');
const router = express.Router();
const {
  getDashboardAnalytics,
  getAllUsers,
  deleteUser,
  createUser
} = require('../controllers/adminController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// All routes require authentication and Admin role
router.use(protect);
router.use(authorizeRoles('Admin'));

// Admin Dashboard stats
router.get('/analytics', getDashboardAnalytics);

// User lists and management
router.route('/users')
  .get(getAllUsers)
  .post(createUser);

router.delete('/users/:id', deleteUser);

module.exports = router;
