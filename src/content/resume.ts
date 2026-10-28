export type Job = {
  role: string;
  company: string;
  group?: string;
  location: string;
  start: string;
  end: string;
  current?: boolean;
  bullets: string[];
  stack: string[];
};

// Rewritten from the CV: one achievement per bullet, past tense for finished work,
// and the measured outcome placed next to the change that produced it.
export const experience: Job[] = [
  {
    role: 'Backend Developer',
    company: 'PT Serasi Autoraya',
    group: 'Astra International',
    location: 'Jakarta',
    start: 'Mar 2025',
    end: 'Present',
    current: true,
    bullets: [
      'Maintain and extend the backend services and REST APIs of IBID, the company’s automotive auction platform, which runs large-scale daily auction operations.',
      'Integrated Azure credential-based login into the authentication flow, cutting login-related issues by 30% and making sign-in more reliable.',
      'Refactored backend services and optimised API endpoints, improving system performance by 20%.',
      'Built and optimised internal operational platforms that reduced manual processes by 25%.',
      'Turn requirements from operations stakeholders into technical designs, and deliver them in Scrum with developers and QA engineers.',
      'Use AI-assisted engineering (Claude-based tooling) for debugging, refactoring and faster feature delivery.',
    ],
    stack: ['Laravel', 'PHP', 'REST APIs', 'Azure', 'MySQL', 'SQL Server'],
  },
  {
    role: 'IoT Engineer Intern',
    company: 'PT Serasi Autoraya',
    group: 'Astra International',
    location: 'Jakarta',
    start: 'Feb 2024',
    end: 'Apr 2024',
    bullets: [
      'Built a Flutter GPS tracking app for real-time fleet monitoring.',
      'Developed Express.js and MongoDB services that process vehicle telemetry delivered through Azure IoT Hub and Azure Service Bus.',
      'Improved telemetry delivery reliability and event-processing efficiency by 35% with a scalable cloud architecture.',
      'Researched and prototyped connected-vehicle systems for fleet and rental operations, and designed device communication workflows with the engineering team.',
    ],
    stack: ['Flutter', 'Express.js', 'MongoDB', 'Azure IoT Hub', 'Azure Service Bus'],
  },
  {
    role: 'Backend Developer Intern',
    company: 'PT Serasi Autoraya',
    group: 'Astra International',
    location: 'Jakarta',
    start: 'Jul 2023',
    end: 'Dec 2023',
    bullets: [
      'Developed and optimised backend features for the IBID auction platform in Laravel (PHP).',
      'Contributed to Sourcing Management System 2.0, speeding up procurement workflows by 20%.',
      'Reduced recurring bugs by 25% through debugging, performance fixes and code optimisation.',
      'Set up Docker and Nginx for local development so it behaved like the deployed environment.',
    ],
    stack: ['Laravel', 'PHP', 'MySQL', 'Docker', 'Nginx'],
  },
  {
    role: 'IT Planning & Budgeting Intern',
    company: 'PT Pertamina Hulu Indonesia',
    location: 'Jakarta',
    start: 'Sep 2021',
    end: 'Feb 2022',
    bullets: [
      'Built budget dashboards comparing planned and actual IT costs, improving reporting clarity and decision-making efficiency by 40%.',
      'Built an electronic archive and document numbering web app in CodeIgniter 4, reducing manual document processing by 30% (later my thesis).',
      'Automated data processing for IT budgeting and reporting, and produced communication material for company-wide initiatives.',
    ],
    stack: ['CodeIgniter 4', 'PHP', 'MySQL', 'Data visualisation'],
  },
];

export const education = [
  {
    school: 'Universitas Brawijaya',
    degree: 'Bachelor of Instrumentation Engineering',
    location: 'Malang',
    dates: 'Sep 2020 – Jan 2025',
    gpa: '3.47 / 4.00',
    notes: 'Microcontrollers, PLC, embedded systems, electronics, instrumentation systems. Thesis: human motion detection with ESP32-CAM and LD2410 radar.',
  },
  {
    school: 'Politeknik STMI Jakarta',
    degree: 'Bachelor of Information Systems',
    location: 'Jakarta',
    dates: 'Aug 2018 – Dec 2022',
    gpa: '3.89 / 4.00',
    notes: 'Database design, ERP systems, business process analysis, UI/UX, Java, Python, PHP, Oracle Database. Thesis: electronic archive system in CodeIgniter 4.',
  },
];

export const leadership = {
  role: 'Programming Team Lead',
  org: 'PyRoC (Physics Robotic Club), Universitas Brawijaya',
  dates: 'Feb 2023 – Dec 2023',
  bullets: [
    'Led the programming division for the club’s robotics projects.',
    'Planned and assigned tasks, and kept the team on its delivery timelines.',
    'Worked with mechanical and electronics members to ship working robots.',
  ],
};

export const skills = [
  { title: 'Backend', items: ['PHP', 'Laravel', 'CodeIgniter 4', 'JavaScript', 'Node.js', 'Express.js', 'REST API design', 'Authentication (Azure, JWT)'] },
  { title: 'Cloud & DevOps', items: ['Azure IoT Hub', 'Azure Service Bus', 'Docker', 'Nginx', 'Git'] },
  { title: 'Databases', items: ['MySQL', 'SQL Server', 'Oracle Database', 'MongoDB'] },
  { title: 'Mobile & IoT', items: ['Flutter', 'ESP32 / ESP32-CAM', 'Arduino', 'Embedded systems'] },
  { title: 'Also', items: ['Python', 'Java', 'Agile & Scrum', 'Bizagi Modeler', 'ADempiere ERP'] },
];

export const certifications = [
  { name: 'Elements of AI', issuer: 'MinnaLearn', year: '2022' },
  { name: 'Machine Learning Developer', issuer: 'Digital Talent Scholarship', year: '2022' },
  { name: 'Data Visualization with Python', issuer: 'Cognitive Class', year: '2022' },
  { name: 'Database Design & Programming with SQL', issuer: 'Digital Talent Scholarship', year: '2021' },
];
