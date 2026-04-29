const User = require('../models/User');
const bcrypt = require('bcryptjs');

// @desc    Update user profile picture
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.profilePicture = req.body.profilePicture || user.profilePicture;

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        department: updatedUser.department,
        profilePicture: updatedUser.profilePicture,
        leaveBalance: updatedUser.leaveBalance,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user password
// @route   PUT /api/users/password
// @access  Private
const updatePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);

    if (user && (await user.matchPassword(oldPassword))) {
      user.password = newPassword;
      await user.save();
      res.json({ message: 'Password updated successfully' });
    } else {
      res.status(401).json({ message: 'Invalid old password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all users grouped by department
// @route   GET /api/users/department-wise
// @access  Private (Principal)
const getUsersByDepartment = async (req, res) => {
  try {
    const groupedUsers = await User.aggregate([
      {
        $group: {
          _id: "$department",
          users: { 
            $push: { 
              _id: "$_id", 
              name: "$name", 
              role: "$role", 
              designation: "$designation",
              email: "$email" 
            } 
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    res.json(groupedUsers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  updateProfile,
  updatePassword,
  getUsersByDepartment
};
