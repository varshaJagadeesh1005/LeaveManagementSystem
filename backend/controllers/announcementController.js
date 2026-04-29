const Announcement = require('../models/Announcement');

// @desc    Get announcements based on user role and department
// @route   GET /api/announcements
// @access  Private
const getAnnouncements = async (req, res) => {
  try {
    const { role, department } = req.user;
    let query = {};

    // Logic for visibility:
    // 1. Principal sees all.
    // 2. Others see announcements where:
    //    (targetDepartment is 'All' OR targetDepartment matches user's department)
    //    AND (targetRoles contains user's role)
    
    if (role !== 'Principal') {
      query = {
        $or: [
          {
            $and: [
              {
                $or: [
                  { targetDepartment: 'All' },
                  { targetDepartment: department }
                ]
              },
              {
                targetRoles: { $in: [role] }
              }
            ]
          },
          { postedBy: req.user._id }
        ]
      };
    }

    const announcements = await Announcement.find(query)
      .populate('postedBy', 'name role department')
      .sort({ createdAt: -1 })
      .limit(20);
      
    res.json(announcements);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create an announcement
// @route   POST /api/announcements
// @access  Private (Principal, HOD)
const createAnnouncement = async (req, res) => {
  try {
    const { title, content, targetDepartment, targetRoles, imageUrl } = req.body;
    
    // Enforcement logic for HODs
    let finalTargetDept = targetDepartment;
    let finalTargetRoles = targetRoles;

    if (req.user.role === 'HOD') {
      // HODs can only announce to their own department
      finalTargetDept = req.user.department;
      // HODs can only announce to Faculty by default, or they can include themselves
      if (!finalTargetRoles || finalTargetRoles.length === 0) {
        finalTargetRoles = ['Faculty'];
      }
    }

    const announcement = await Announcement.create({
      title,
      content,
      postedBy: req.user._id,
      targetDepartment: finalTargetDept || 'All',
      targetRoles: finalTargetRoles || ['Faculty', 'HOD', 'Principal'],
      imageUrl
    });

    res.status(201).json(announcement);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAnnouncements,
  createAnnouncement
};
