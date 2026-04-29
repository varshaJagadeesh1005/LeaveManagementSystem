const Holiday = require('../models/Holiday');

// @desc    Get all holidays
// @route   GET /api/holidays
// @access  Private
const getHolidays = async (req, res) => {
  try {
    const holidays = await Holiday.find().sort({ date: 1 });
    res.json(holidays);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add a new holiday
// @route   POST /api/holidays
// @access  Private (Principal)
const addHoliday = async (req, res) => {
  try {
    const { date, description } = req.body;
    
    // Check if date already exists
    const existing = await Holiday.findOne({ date });
    if (existing) {
      return res.status(400).json({ message: 'Holiday already exists on this date' });
    }

    const holiday = await Holiday.create({
      date,
      description
    });

    res.status(201).json(holiday);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a holiday
// @route   DELETE /api/holidays/:id
// @access  Private (Principal)
const deleteHoliday = async (req, res) => {
  try {
    const holiday = await Holiday.findById(req.params.id);
    if (!holiday) {
      return res.status(404).json({ message: 'Holiday not found' });
    }

    await holiday.deleteOne();
    res.json({ message: 'Holiday removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getHolidays,
  addHoliday,
  deleteHoliday
};
