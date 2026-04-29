require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Leave = require('./models/Leave');
const Holiday = require('./models/Holiday');

const syncBalances = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected for Sync');

    // 1. Reset everyone to 12/10 first to avoid cumulative errors
    await User.updateMany({}, {
      $set: { 'leaveBalance.casual': 12, 'leaveBalance.sick': 10 }
    });
    console.log('Reset all user balances to 12 Casual / 10 Sick.');

    // 2. Fetch all approved leaves
    const approvedLeaves = await Leave.find({
      status: { $in: ['Approved_by_HOD', 'Final_Approved'] }
    });
    
    console.log(`Found ${approvedLeaves.length} approved leaves to sync.`);

    const holidays = await Holiday.find();
    const holidayDates = holidays.map(h => h.date.toDateString());

    for (const leave of approvedLeaves) {
      let days = 0;
      const start = new Date(leave.startDate);
      const end = new Date(leave.endDate);

      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        if (d.getDay() !== 0 && !holidayDates.includes(d.toDateString())) {
          days++;
        }
      }

      if (days > 0) {
        const field = leave.leaveType === 'Casual' ? 'leaveBalance.casual' : 'leaveBalance.sick';
        await User.findByIdAndUpdate(leave.faculty, {
          $inc: { [field]: -days }
        });
        console.log(`Deducted ${days} ${leave.leaveType} days for user ID ${leave.faculty}`);
      }
    }

    console.log('Synchronization complete!');
    mongoose.connection.close();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

syncBalances();
