const express = require('express');
const { getVacancyTrends, getAttendanceHeatmap } = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/rbacMiddleware');

const router = express.Router();

router.get('/vacancies', protect, authorizeRoles('Principal'), getVacancyTrends);
router.get('/heatmap', protect, authorizeRoles('Principal'), getAttendanceHeatmap);

module.exports = router;
