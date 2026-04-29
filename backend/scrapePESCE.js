const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');
const path = require('path');

const seedDataDir = path.join(__dirname, 'seedData');

// Ensure the directory exists
if (!fs.existsSync(seedDataDir)) {
  fs.mkdirSync(seedDataDir);
}

const departments = [
  { name: 'Automobile Engineering', url: 'https://pesce.ac.in/department-automobile-engineering.php' },
  { name: 'Civil Engineering', url: 'https://pesce.ac.in/department-civil-engineering.php' },
  { name: 'Computer Science', url: 'https://pesce.ac.in/department-computer-science.php' },
  { name: 'AI & ML', url: 'https://pesce.ac.in/department-artificial-intelligence-machine-learning.php' },
  { name: 'Data Science', url: 'https://pesce.ac.in/department-data-science.php' },
  { name: 'CS & Business', url: 'https://pesce.ac.in/dep-cs-business-system.php' },
  { name: 'Electronics & Communication', url: 'https://pesce.ac.in/dep-electrionics-communication-engg.php' },
  { name: 'Electrical & Electronics', url: 'https://pesce.ac.in/dep-electrical-electronics-engg.php' },
  { name: 'Industrial & Production', url: 'https://pesce.ac.in/dep-industrial-production-engg.php' },
  { name: 'Information Science', url: 'https://pesce.ac.in/dep-information-science-engg.php' },
  { name: 'Mechanical Engineering', url: 'https://pesce.ac.in/dep-mechanical-engg.php' },
  { name: 'Robotics', url: 'https://pesce.ac.in/dep-robotics.php' },
  { name: 'VLSI', url: 'https://pesce.ac.in/dep-electrionics-communication-engg-VLSI.php' },
  { name: 'MCA', url: 'https://pesce.ac.in/dep-master-computer-application.php' },
  { name: 'MBA', url: 'https://pesce.ac.in/dep-master-business-administration.php' },
  { name: 'Mathematics', url: 'https://pesce.ac.in/dep-math.php' },
  { name: 'Physics', url: 'https://pesce.ac.in/dep-physics.php' },
  { name: 'Chemistry', url: 'https://pesce.ac.in/dep-chem.php' }
];

const scrapeDepartment = async (dept) => {
  try {
    const { data } = await axios.get(dept.url);
    const $ = cheerio.load(data);
    
    const facultyList = [];
    
    // Look for faculty cards. Typically they have a class "name" with an h2, or similar structure
    // From the raw HTML: <div class="col-md-9 name my-auto"><h2>Dr. Vinay S </h2> <ul class="Fa-list"><li>... Designation ...</li></ul></div>
    
    $('.name').each((i, el) => {
      let name = $(el).find('h2').text().trim();
      
      // Attempt to find designation
      let designation = 'Faculty';
      $(el).find('.Fa-list li').each((j, liEl) => {
        const text = $(liEl).text().trim();
        // Check if this li contains the designation (often checking if it's NOT an email or other field)
        if (text && !text.includes('@') && !text.includes('View more')) {
            designation = text;
        }
      });

      if (!name) return; // Skip if no name

      // Cleanup
      name = name.replace(/\s+/g, ' '); // remove extra spaces
      designation = designation.replace(/\s+/g, ' ');

      // Determine Role
      let role = 'Faculty';
      if (designation.toLowerCase().includes('hod') || designation.toLowerCase().includes('head')) {
          role = 'HOD';
      }

      // Generate email
      let email;
      if (role === 'HOD') {
          // e.g. hod_cs@test.com
          email = `hod_${dept.name.toLowerCase().replace(/[^a-z]/g, '').substring(0, 8)}@test.com`;
      } else {
          const emailName = name.toLowerCase().replace(/[^a-z]/g, '').substring(0, 15);
          email = `${emailName}_${dept.name.toLowerCase().replace(/[^a-z]/g, '').substring(0, 5)}@test.com`;
      }

      facultyList.push({
        name,
        email,
        password: 'password123',
        role,
        department: dept.name,
        designation: designation
      });
    });

    // Write to file
    const safeFileName = dept.name.toLowerCase().replace(/[^a-z0-9]/g, '_') + '.json';
    fs.writeFileSync(
        path.join(seedDataDir, safeFileName), 
        JSON.stringify(facultyList, null, 2)
    );
    console.log(`Scraped ${facultyList.length} faculty members for ${dept.name}`);

  } catch (err) {
    console.error(`Error scraping ${dept.name}: ${err.message}`);
  }
};

const runScraper = async () => {
  for (const dept of departments) {
    await scrapeDepartment(dept);
    // Be polite, wait a bit between requests
    await new Promise(res => setTimeout(res, 500));
  }
  console.log('Scraping completed!');
};

runScraper();
