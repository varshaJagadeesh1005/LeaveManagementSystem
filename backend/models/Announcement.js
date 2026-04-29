const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  targetDepartment: {
    type: String,
    default: 'All', // 'All' or specific department like 'Computer Science'
  },
  targetRoles: [{
    type: String,
    enum: ['Faculty', 'HOD', 'Principal'],
    default: ['Faculty', 'HOD', 'Principal']
  }],
  imageUrl: {
    type: String,
  },
}, { timestamps: true });

const Announcement = mongoose.model('Announcement', announcementSchema);

module.exports = Announcement;
