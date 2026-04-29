const cron = require('node-cron');
const ExcelJS = require('exceljs');
const User = require('../models/User');
const Leave = require('../models/Leave');
const fs = require('fs');
const path = require('path');

const setupCronJobs = () => {
  // 1. Annual Leave Balance Reset (Runs Jan 1st at 00:00)
  cron.schedule('0 0 1 1 *', async () => {
    console.log('Running Annual Leave Balance Reset');
    try {
      await User.updateMany({}, {
        $set: {
          'leaveBalance.casual': 12,
          'leaveBalance.sick': 10
        }
      });
      console.log('Successfully reset leave balances for all users.');
    } catch (error) {
      console.error('Error resetting leave balances:', error);
    }
  });

  // 2. Monthly Report Generation via ExcelJS (Runs 1st of every month at 01:00)
  cron.schedule('0 1 1 * *', async () => {
    console.log('Running Monthly Report Generation');
    try {
      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet('Monthly Leaves');

      sheet.columns = [
        { header: 'Faculty Name', key: 'name', width: 20 },
        { header: 'Department', key: 'department', width: 20 },
        { header: 'Leave Type', key: 'leaveType', width: 15 },
        { header: 'Status', key: 'status', width: 15 },
        { header: 'Start Date', key: 'startDate', width: 15 },
        { header: 'End Date', key: 'endDate', width: 15 },
      ];

      // Get leaves from last month
      const now = new Date();
      const firstDayLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const lastDayLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

      const leaves = await Leave.find({
        createdAt: { $gte: firstDayLastMonth, $lte: lastDayLastMonth }
      }).populate('faculty');

      leaves.forEach(leave => {
        if(leave.faculty) {
          sheet.addRow({
            name: leave.faculty.name,
            department: leave.department,
            leaveType: leave.leaveType,
            status: leave.status,
            startDate: leave.startDate.toISOString().split('T')[0],
            endDate: leave.endDate.toISOString().split('T')[0],
          });
        }
      });

      const dir = path.join(__dirname, '../reports');
      if (!fs.existsSync(dir)){
          fs.mkdirSync(dir);
      }
      
      const fileName = `Leave_Report_${firstDayLastMonth.toLocaleString('default', { month: 'long' })}_${firstDayLastMonth.getFullYear()}.xlsx`;
      await workbook.xlsx.writeFile(path.join(dir, fileName));
      console.log(`Successfully generated monthly report: ${fileName}`);

    } catch (error) {
      console.error('Error generating monthly report:', error);
    }
  });
};

module.exports = setupCronJobs;
