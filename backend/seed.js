require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Company = require('./models/Company');
const Job = require('./models/Job');
const Application = require('./models/Application');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/skillsync');
    console.log('Connected to MongoDB for seeding extra companies and jobs...');

    // Clear existing data
    await User.deleteMany({});
    await Company.deleteMany({});
    await Job.deleteMany({});
    await Application.deleteMany({});
    console.log('Cleared old records.');

    // 1. Create Users
    // Admin
    const admin = await User.create({
      firstName: 'System',
      lastName: 'Administrator',
      email: 'admin@skillsync.com',
      password: 'admin123',
      phone: '9999999999',
      role: 'Admin'
    });

    // Recruiter
    const recruiter = await User.create({
      firstName: 'Sarah',
      lastName: 'Recruiter',
      email: 'recruiter@skillsync.com',
      password: 'recruiter123',
      phone: '9888888888',
      role: 'Recruiter'
    });

    // Candidate
    const candidate = await User.create({
      firstName: 'Alex',
      lastName: 'Candidate',
      email: 'candidate@skillsync.com',
      password: 'candidate123',
      phone: '9777777777',
      role: 'Candidate',
      skills: ['React', 'Node.js', 'JavaScript', 'CSS'],
      education: 'B.S. in Computer Science, State University',
      experience: 'Frontend Developer Intern, Web agency (6 Months)',
      resume: '/uploads/sample-resume.pdf'
    });
    console.log('Users seeded: Admin, Recruiter, Candidate.');

    // 2. Create 15 Companies
    const companyData = [
      { name: 'TechNova Solutions', loc: 'Delhi', web: 'www.technova.io', desc: 'TechNova designs high-performance enterprise applications and cloud-native solutions.' },
      { name: 'CloudStream Systems', loc: 'Bangalore', web: 'www.cloudstream.net', desc: 'CloudStream is a premier provider of live streaming backend services and Content Delivery Networks.' },
      { name: 'Apex Digital', loc: 'Remote', web: 'www.apexdigital.com', desc: 'Apex Digital is a full-service creative agency building digital products and web portals.' },
      { name: 'ByteCraft Lab', loc: 'Mumbai', web: 'www.bytecraft.dev', desc: 'ByteCraft specializes in custom mobile application development and modern web development.' },
      { name: 'Quantum AI', loc: 'Delhi', web: 'www.quantumai.tech', desc: 'Quantum AI conducts advanced research in neural network model compression and data analytics.' },
      { name: 'Zenith Systems', loc: 'Hyderabad', web: 'www.zenithsys.co', desc: 'Zenith develops high-throughput distributed systems and data warehouse storage.' },
      { name: 'BlueSky Ventures', loc: 'Noida', web: 'www.bluesky.ventures', desc: 'BlueSky incubates early-stage startups and provides infrastructure consulting services.' },
      { name: 'Peak Analytics', loc: 'Pune', web: 'www.peakanalytics.in', desc: 'Peak Analytics provides business intelligence, financial reporting, and forecasting pipelines.' },
      { name: 'InnovateX Labs', loc: 'Remote', web: 'www.innovatex.io', desc: 'InnovateX is a research lab focusing on Web3 protocols, smart contracts, and decentralized apps.' },
      { name: 'Alpha Cyber Security', loc: 'Chennai', web: 'www.alphacyber.com', desc: 'Alpha Cyber Security specializes in network penetration testing, auditing, and firewalls.' },
      { name: 'Synergy Software Systems', loc: 'Kolkata', web: 'www.synergysoft.com', desc: 'Synergy designs ERP systems, billing software, and custom inventory databases.' },
      { name: 'Nexus Digital Technologies', loc: 'Delhi', web: 'www.nexusdigital.tech', desc: 'Nexus builds modern user interfaces, static websites, and content management tools.' },
      { name: 'DevFlow Industries', loc: 'Bangalore', web: 'www.devflow.org', desc: 'DevFlow builds tools for developer productivity, Git integrations, and CI/CD pipelines.' },
      { name: 'NetWeb Link Corp', loc: 'Gurgaon', web: 'www.netweblink.com', desc: 'NetWeb Link manages fiber networks, DNS servers, and large-scale intranet architectures.' },
      { name: 'Spark Media Network', loc: 'Remote', web: 'www.sparkmedia.io', desc: 'Spark Media is a digital advertising platform managing banner ads and video sponsorships.' }
    ];

    const companies = [];
    for (const c of companyData) {
      const created = await Company.create({
        companyName: c.name,
        description: c.desc,
        website: c.web,
        location: c.loc,
        logo: '',
        ownerId: recruiter._id
      });
      companies.push(created);
    }
    console.log(`Seeded ${companies.length} companies successfully.`);

    // 3. Create 20 Jobs
    const jobsData = [
      { title: 'Full Stack Developer', idx: 0, desc: 'Looking for a MERN developer to design backend RESTful endpoints and clean interactive dashboard widgets.', sal: '$75,000 - $95,000', exp: '1-2 years', type: 'Full-time', skills: ['React', 'Node.js', 'Express', 'MongoDB'] },
      { title: 'Backend Engineer', idx: 1, desc: 'Maintain database structures, build background jobs, and scale REST APIs using Express and Node.', sal: '$80,000 - $110,000', exp: '3+ years', type: 'Full-time', skills: ['Node.js', 'MongoDB', 'Redis', 'Docker'] },
      { title: 'React Developer', idx: 2, desc: 'Join our creative team to build beautiful dashboard interfaces and glassmorphic designs using Tailwind CSS.', sal: '$60,000 - $80,050', exp: 'Fresher / Entry', type: 'Full-time', skills: ['React', 'Tailwind CSS', 'JavaScript', 'HTML'] },
      { title: 'UI/UX Design Intern', idx: 3, desc: 'Design mockups and build interactive prototypes for mobile apps and web platforms.', sal: 'Stipend: $1,500/mo', exp: 'Fresher', type: 'Internship', skills: ['Figma', 'HTML', 'CSS', 'JavaScript'] },
      { title: 'Machine Learning Scientist', idx: 4, desc: 'Optimize neural networks, compress model layers, and deploy inference pipelines on local servers.', sal: '$120,000 - $145,000', exp: '2-4 years', type: 'Full-time', skills: ['Python', 'PyTorch', 'NumPy', 'Docker'] },
      { title: 'Systems Architect', idx: 5, desc: 'Design high-availability clusters, configure VPC gateways, and plan server redundancies.', sal: '$140,050 - $175,000', exp: '5+ years', type: 'Contract', skills: ['VPC', 'Linux', 'Docker', 'Kubernetes'] },
      { title: 'DevOps Engineer', idx: 6, desc: 'Set up automated pipelines, build docker containers, and monitor server logs.', sal: '$90,000 - $115,000', exp: '2+ years', type: 'Full-time', skills: ['GitHub Actions', 'Docker', 'Bash', 'Linux'] },
      { title: 'Business Data Analyst', idx: 7, desc: 'Retrieve metrics, write aggregations, and present visual dashboards to stakeholders.', sal: '$55,000 - $70,000', exp: '1-2 years', type: 'Full-time', skills: ['SQL', 'Excel', 'Python', 'PowerBI'] },
      { title: 'Product Manager', idx: 8, desc: 'Manage project milestones, align team features, and interact with early-stage investors.', sal: '$100,000 - $125,000', exp: '3+ years', type: 'Full-time', skills: ['Agile', 'Scrum', 'Jira', 'Roadmapping'] },
      { title: 'Cybersecurity Analyst', idx: 9, desc: 'Conduct network scans, test endpoint security, and write compliance reports.', sal: '$95,000 - $120,000', exp: '2+ years', type: 'Full-time', skills: ['Wireshark', 'Metasploit', 'Linux', 'Firewalls'] },
      { title: 'QA Automation Engineer', idx: 10, desc: 'Write end-to-end integration tests and mock network requests.', sal: '$70,000 - $90,000', exp: '2+ years', type: 'Full-time', skills: ['Selenium', 'Playwright', 'JavaScript', 'Jest'] },
      { title: 'Frontend Developer', idx: 11, desc: 'Optimize render states, implement responsive drawers, and improve core web vitals.', sal: '$65,000 - $85,000', exp: '1-3 years', type: 'Full-time', skills: ['React', 'CSS', 'JavaScript', 'Vite'] },
      { title: 'Node.js Developer', idx: 12, desc: 'Build modular auth pipelines, design file upload helpers, and set up cron schedules.', sal: '$75,000 - $98,000', exp: '2+ years', type: 'Full-time', skills: ['Node.js', 'Express', 'Mongoose', 'JWT'] },
      { title: 'Network Administrator', idx: 13, desc: 'Manage DNS zones, configure routers, and protect intranet bandwidth.', sal: '$60,000 - $78,000', exp: '1-3 years', type: 'Full-time', skills: ['DNS', 'Routers', 'Linux', 'Subnets'] },
      { title: 'Mobile Developer', idx: 14, desc: 'Develop Android and iOS apps, integrate push notifications, and build local data stores.', sal: '$80,000 - $105,000', exp: '2+ years', type: 'Full-time', skills: ['React Native', 'Swift', 'Kotlin', 'Firebase'] },
      { title: 'Python Developer', idx: 0, desc: 'Write web scrapers, parse logs, and build data engineering pipelines.', sal: '$75,000 - $95,000', exp: '1-2 years', type: 'Full-time', skills: ['Python', 'BeautifulSoup', 'Pandas', 'SQL'] },
      { title: 'Cloud Infrastructure Engineer', idx: 1, desc: 'Configure cloud storage buckets, load balancers, and compute instances.', sal: '$110,000 - $130,000', exp: '3+ years', type: 'Full-time', skills: ['AWS', 'Terraform', 'Linux', 'Docker'] },
      { title: 'Web Developer', idx: 2, desc: 'Implement landing pages, optimize contact forms, and style HTML templates.', sal: '$50,000 - $65,000', exp: 'Fresher', type: 'Internship', skills: ['HTML', 'CSS', 'JavaScript', 'Bootstrap'] },
      { title: 'Database Administrator', idx: 4, desc: 'Manage indexes, optimize complex lookups, and schedule database backups.', sal: '$90,000 - $115,000', exp: '3+ years', type: 'Full-time', skills: ['MongoDB', 'PostgreSQL', 'Linux', 'Admin'] },
      { title: 'Scrum Master', idx: 8, desc: 'Conduct standups, remove blockers, and manage development sprint cycles.', sal: '$85,000 - $105,000', exp: '2+ years', type: 'Full-time', skills: ['Scrum', 'Agile', 'Jira', 'Kanban'] }
    ];

    const jobs = [];
    for (const j of jobsData) {
      const created = await Job.create({
        title: j.title,
        companyId: companies[j.idx]._id,
        description: j.desc,
        salary: j.sal,
        location: companies[j.idx].location,
        experience: j.exp,
        jobType: j.type,
        skills: j.skills,
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        postedBy: recruiter._id
      });
      jobs.push(created);
    }
    console.log(`Seeded ${jobs.length} jobs successfully.`);

    // 4. Create one initial Application
    await Application.create({
      jobId: jobs[0]._id,
      candidateId: candidate._id,
      resume: '/uploads/sample-resume.pdf',
      status: 'Pending'
    });
    console.log('Seeded candidate application.');

    console.log('Database seeded with 15 companies and 20 jobs successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();
