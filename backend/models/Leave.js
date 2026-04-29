const mongoose = require('mongoose');

const adjustmentSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  timeSlot: { type: String, required: true }, // e.g., "10:00 AM - 11:00 AM"
  classInfo: { type: String, required: true }, // e.g., "B.Tech CSE 2nd Yr"
  substituteFaculty: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  status: {
    type: String,
    enum: ['Pending', 'Accepted', 'Declined'],
    default: 'Pending'
  }
});

const leaveSchema = new mongoose.Schema({
  faculty: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  department: {
    type: String,
    required: true,
  },
  leaveType: {
    type: String,
    enum: ['Casual', 'Sick'],
    required: true,
  },
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    required: true,
  },
  reason: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved_by_HOD', 'Final_Approved', 'Rejected'],
    default: 'Pending',
  },
  adjustments: [adjustmentSchema], // Array tracking class swaps
  documentUrl: {
    type: String, // Link to uploaded medical certificate or other document
  },
  rejectionReason: {
    type: String,
  }
}, { timestamps: true });

// Indexes for performance
leaveSchema.index({ faculty: 1 });
leaveSchema.index({ department: 1 });
leaveSchema.index({ status: 1 });

const Leave = mongoose.model('Leave', leaveSchema);

module.exports = Leave;
