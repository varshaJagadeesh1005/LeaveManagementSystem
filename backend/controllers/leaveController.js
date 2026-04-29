const Leave = require('../models/Leave');
const User = require('../models/User');
const Holiday = require('../models/Holiday');
const sendEmail = require('../utils/sendEmail');

// @desc    Apply for leave
// @route   POST /api/leaves
// @access  Private (Faculty)
const applyLeave = async (req, res) => {
  try {
    const { leaveType, startDate, endDate, reason, adjustments, documentUrl } = req.body;
    
    // Calculate exact days ignoring Sundays and Holidays
    let days = 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    const holidays = await Holiday.find({
      date: { $gte: start, $lte: end }
    });
    const holidayDates = holidays.map(h => h.date.toDateString());

    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      if (d.getDay() !== 0 && !holidayDates.includes(d.toDateString())) { // 0 is Sunday
        days++;
      }
    }

    if (days === 0) {
      return res.status(400).json({ message: 'Selected duration contains only holidays/weekends.' });
    }

    // Check balance
    const user = await User.findById(req.user._id);
    
    if (leaveType === 'Casual' && user.leaveBalance.casual < days) {
      return res.status(400).json({ message: 'Insufficient Casual Leave balance' });
    }
    if (leaveType === 'Sick' && user.leaveBalance.sick < days) {
      return res.status(400).json({ message: 'Insufficient Sick Leave balance' });
    }

    const leave = await Leave.create({
      faculty: req.user._id,
      department: req.user.department,
      leaveType,
      startDate,
      endDate,
      reason,
      documentUrl,
      adjustments: adjustments || [], // Array of { date, timeSlot, classInfo, substituteFaculty }
    });

    // Send email to HOD
    try {
      const hod = await User.findOne({ department: req.user.department, role: 'HOD' });
      if (hod) {
        await sendEmail({
          email: hod.email,
          subject: 'New Leave Request Submitted',
          message: `Faculty ${user.name} has submitted a new ${leaveType} leave request from ${startDate} to ${endDate}. Reason: ${reason}. Please log in to review.`
        });
      }
    } catch (err) {
      console.error('Email sending failed:', err);
    }

    res.status(201).json(leave);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get leave requests (Filters based on role)
// @route   GET /api/leaves
// @access  Private
const getLeaves = async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'Faculty') {
      filter = { faculty: req.user._id };
    } else if (req.user.role === 'HOD') {
      filter = { department: req.user.department };
    }
    // Principal sees all

    const leaves = await Leave.find(filter)
      .populate('faculty', 'name email department')
      .populate('adjustments.substituteFaculty', 'name')
      .sort({ createdAt: -1 });
      
    res.json(leaves);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Respond to an adjustment request
// @route   PUT /api/leaves/:id/adjustments/:adjId
// @access  Private (Faculty - Substitute)
const respondToAdjustment = async (req, res) => {
  try {
    const { status } = req.body; // 'Accepted' or 'Declined'
    const leave = await Leave.findById(req.params.id);
    
    if (!leave) return res.status(404).json({ message: 'Leave not found' });

    const adjustment = leave.adjustments.id(req.params.adjId);
    if (!adjustment) return res.status(404).json({ message: 'Adjustment not found' });

    // Verify it's the correct substitute responding
    if (adjustment.substituteFaculty.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized for this adjustment' });
    }

    adjustment.status = status;
    await leave.save();

    // If declined, alert Principal via Socket.io
    if (status === 'Declined') {
      const io = req.app.get('io');
      io.to('PrincipalRoom').emit('conflict_alert', {
        message: `Faculty ${req.user.name} declined a class substitution request.`,
        leaveId: leave._id,
      });
    }

    res.json(leave);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update leave status (HOD / Principal)
// @route   PUT /api/leaves/:id/status
// @access  Private (HOD, Principal)
const updateLeaveStatus = async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;
    const leave = await Leave.findById(req.params.id).populate('faculty');

    if (!leave) return res.status(404).json({ message: 'Leave not found' });

    // Role checks
    if (req.user.role === 'HOD' && status === 'Final_Approved') {
       return res.status(403).json({ message: 'HOD cannot give final approval' });
    }
    
    // Only HOD of same department can approve
    if (req.user.role === 'HOD' && req.user.department !== leave.department) {
        return res.status(403).json({ message: 'Not authorized for this department' });
    }

    const oldStatus = leave.status;
    leave.status = status;
    if (status === 'Rejected' && rejectionReason) {
      leave.rejectionReason = rejectionReason;
    }

    await leave.save();

    // CALCULATE DAYS
    let days = 0;
    const start = new Date(leave.startDate);
    const end = new Date(leave.endDate);
    const holidays = await Holiday.find({ date: { $gte: start, $lte: end } });
    const holidayDates = holidays.map(h => h.date.toDateString());

    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      if (d.getDay() !== 0 && !holidayDates.includes(d.toDateString())) {
        days++;
      }
    }

    const field = leave.leaveType === 'Casual' ? 'leaveBalance.casual' : 'leaveBalance.sick';

    // 1. DEDUCT if becoming approved from a non-approved state
    const isNowApproved = (status === 'Approved_by_HOD' || status === 'Final_Approved');
    const wasApproved = (oldStatus === 'Approved_by_HOD' || oldStatus === 'Final_Approved');

    if (isNowApproved && !wasApproved) {
      // Deduct days
      await User.findByIdAndUpdate(leave.faculty._id, {
        $inc: { [field]: -days }
      });
    }

    // 2. REFUND if becoming rejected from an approved state
    if (status === 'Rejected' && wasApproved) {
      // Refund days
      await User.findByIdAndUpdate(leave.faculty._id, {
        $inc: { [field]: days }
      });
    }

    // Send email to faculty
    try {
      let message = `Your leave request status has been updated to: ${status.replace(/_/g, ' ')}.`;
      if (status === 'Rejected' && rejectionReason) {
        message += `\nReason for rejection: ${rejectionReason}`;
      }
      
      await sendEmail({
        email: leave.faculty.email,
        subject: `Leave Request Status Update: ${status.replace(/_/g, ' ')}`,
        message: message
      });
    } catch (err) {
      console.error('Email sending failed:', err);
    }

    res.json(leave);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get departmental leave analytics for HOD
// @route   GET /api/leaves/analytics/department
// @access  Private (HOD)
const getDepartmentAnalytics = async (req, res) => {
  try {
    if (req.user.role !== 'HOD') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const faculty = await User.find({ department: req.user.department, role: 'Faculty' })
      .select('name email leaveBalance');

    const analytics = faculty.map(f => ({
      _id: f._id,
      name: f.name,
      email: f.email,
      casualTaken: 12 - f.leaveBalance.casual,
      sickTaken: 10 - f.leaveBalance.sick,
      casualRemaining: f.leaveBalance.casual,
      sickRemaining: f.leaveBalance.sick
    }));

    res.json(analytics);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get global leave analytics grouped by department for Principal
// @route   GET /api/leaves/analytics/global
// @access  Private (Principal)
const getGlobalAnalytics = async (req, res) => {
  try {
    if (req.user.role !== 'Principal') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const stats = await User.aggregate([
      {
        $group: {
          _id: "$department",
          totalFaculty: { $sum: 1 },
          totalCasualTaken: { $sum: { $subtract: [12, "$leaveBalance.casual"] } },
          totalSickTaken: { $sum: { $subtract: [10, "$leaveBalance.sick"] } }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  applyLeave,
  getLeaves,
  respondToAdjustment,
  updateLeaveStatus,
  getDepartmentAnalytics,
  getGlobalAnalytics
};
