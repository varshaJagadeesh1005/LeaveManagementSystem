const express = require('express');
const { updateProfile, updatePassword, getUsersByDepartment } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/rbacMiddleware');

const router = express.Router();

router.put('/profile', protect, updateProfile);
router.put('/password', protect, updatePassword);
router.get('/department-wise', protect, authorizeRoles('Principal'), getUsersByDepartment);

module.exports = router;
