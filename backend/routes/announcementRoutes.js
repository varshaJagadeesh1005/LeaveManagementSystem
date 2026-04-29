const express = require('express');
const { getAnnouncements, createAnnouncement } = require('../controllers/announcementController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/rbacMiddleware');

const router = express.Router();

router.get('/', protect, getAnnouncements);
router.post('/', protect, authorizeRoles('Principal', 'HOD'), createAnnouncement);

module.exports = router;
