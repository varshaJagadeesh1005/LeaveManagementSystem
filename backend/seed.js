const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');
const User = require('./models/User');

const fs = require('fs');

const seedUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected for Seeding');

    // Clear existing users
    await User.deleteMany();
    console.log('Existing users cleared.');

    let allUsers = [];

    const seedDataDir = path.join(__dirname, 'seedData');
    if (fs.existsSync(seedDataDir)) {
      const files = fs.readdirSync(seedDataDir);
      for (const file of files) {
        if (file.endsWith('.json')) {
          const filePath = path.join(seedDataDir, file);
          const fileData = fs.readFileSync(filePath, 'utf8');
          try {
            const usersList = JSON.parse(fileData);
            // Ensure unique emails per file if the scraper accidentally duplicated
            const uniqueUsers = Array.from(new Map(usersList.map(item => [item.email, item])).values());
            allUsers = allUsers.concat(uniqueUsers);
          } catch (e) {
            console.error(`Error parsing JSON from ${file}`);
          }
        }
      }
    }

    // Add the Principal explicitly
    const hasPrincipal = allUsers.some(u => u.role === 'Principal');
    if (!hasPrincipal) {
      allUsers.push({
        name: 'Dr. N.L.Murali Krishna (Principal)',
        email: 'principal@pesce.test',
        password: 'password123',
        role: 'Principal',
        department: 'Administration',
      });
    }

    // Ensure all emails are completely unique across all departments
    const finalUniqueUsers = Array.from(new Map(allUsers.map(item => [item.email, item])).values());

    for (const userData of finalUniqueUsers) {
      await User.create(userData); // using .create() to trigger pre-save hooks (password hashing)
    }

    console.log(`Successfully seeded ${finalUniqueUsers.length} users across multiple departments!`);
    
    mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error(`Error with seeding data: ${error}`);
    process.exit(1);
  }
};

seedUsers();

