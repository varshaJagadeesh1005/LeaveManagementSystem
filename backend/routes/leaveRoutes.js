const express = require('express');
const {
  applyLeave,
  getLeaves,
  respondToAdjustment,
  updateLeaveStatus,
  getDepartmentAnalytics,
  getGlobalAnalytics
} = require('../controllers/leaveController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/rbacMiddleware');

const router = express.Router();

// Common: Get leaves
router.get('/', protect, getLeaves);

// Analytics
router.get('/analytics/department', protect, authorizeRoles('HOD'), getDepartmentAnalytics);
router.get('/analytics/global', protect, authorizeRoles('Principal'), getGlobalAnalytics);

// Faculty: Apply leave
router.post('/', protect, authorizeRoles('Faculty'), applyLeave);

// Faculty (Substitute): Respond to adjustment
router.put('/:id/adjustments/:adjId', protect, authorizeRoles('Faculty'), respondToAdjustment);

// HOD & Principal: Update overall leave status
router.put('/:id/status', protect, authorizeRoles('HOD', 'Principal'), updateLeaveStatus);

module.exports = router;
