const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['Faculty', 'HOD', 'Principal'],
    required: true,
  },
  profilePicture: {
    type: String,
    default: 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png'
  },
  department: {
    type: String,
    required: true, // Used for HOD scope and aggregations
  },
  designation: {
    type: String,
    default: 'Faculty' // e.g., Assistant Professor, Associate Professor, HOD
  },
  leaveBalance: {
    casual: {
      type: Number,
      default: 12, // e.g., 12 casual leaves per year
    },
    sick: {
      type: Number,
      default: 10, // e.g., 10 sick leaves per year
    }
  }
}, { timestamps: true });

// Indexing for performance
userSchema.index({ department: 1 });
userSchema.index({ role: 1 });
userSchema.index({ designation: 1 });

// Password Hash middleware
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Match password method
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);

module.exports = User;
