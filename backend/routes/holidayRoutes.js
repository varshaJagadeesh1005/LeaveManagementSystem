const express = require('express');
const {
  getHolidays,
  addHoliday,
  deleteHoliday
} = require('../controllers/holidayController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/rbacMiddleware');

const router = express.Router();

router.get('/', protect, getHolidays);
router.post('/', protect, authorizeRoles('Principal'), addHoliday);
router.delete('/:id', protect, authorizeRoles('Principal'), deleteHoliday);

module.exports = router;
