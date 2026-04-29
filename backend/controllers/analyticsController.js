const Leave = require('../models/Leave');
const User = require('../models/User');

// @desc    Get department-wise vacancy trends
// @route   GET /api/analytics/vacancies
// @access  Private (Principal)
const getVacancyTrends = async (req, res) => {
  try {
    const trends = await Leave.aggregate([
      { 
        $match: { 
          status: 'Final_Approved' // Only count actual leaves
        } 
      },
      {
        $group: {
          _id: "$department",
          totalLeaves: { $sum: 1 },
        }
      },
      {
        $project: {
          department: "$_id",
          totalLeaves: 1,
          _id: 0
        }
      },
      { $sort: { totalLeaves: -1 } }
    ]);

    res.json(trends);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get real-time attendance heatmap data
// @route   GET /api/analytics/heatmap
// @access  Private (Principal)
const getAttendanceHeatmap = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const activeLeaves = await Leave.aggregate([
      {
        $match: {
          status: 'Final_Approved',
          startDate: { $lte: today },
          endDate: { $gte: today }
        }
      },
      {
        $group: {
          _id: "$department",
          absentCount: { $sum: 1 }
        }
      }
    ]);

    res.json(activeLeaves);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getVacancyTrends,
  getAttendanceHeatmap
};
