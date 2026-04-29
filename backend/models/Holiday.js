const mongoose = require('mongoose');

const holidaySchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
    unique: true, // A specific day can only be marked as a holiday once
  },
  description: {
    type: String,
    required: true,
  }
}, { timestamps: true });

const Holiday = mongoose.model('Holiday', holidaySchema);

module.exports = Holiday;
