export const REPOS = {
  api: 'https://github.com/artysficial/auction-platform-api',
  portfolio: 'https://github.com/artysficial/imronarth-portfolio',
};

export type ProjectCategory = 'Backend' | 'Cloud & IoT' | 'Full stack' | 'Research';

export type Project = {
  slug: string;
  title: string;
  category: ProjectCategory;
  year: string;
  role: string;
  context: string;
  icon: string;
  summary: string;
  highlight?: string;
  problem: string;
  approach: string[];
  outcome: string[];
  stack: string[];
  links?: { label: string; href: string; icon: string }[];
  article?: string;
  // work for an employer: described, but the code is not public
  confidential?: boolean;
};

export const projectCategories: ProjectCategory[] = ['Backend', 'Cloud & IoT', 'Full stack', 'Research'];

export const projects: Project[] = [
  {
    slug: 'auction-platform-api',
    title: 'Auction Platform API',
    category: 'Backend',
    year: '2026',
    role: 'Personal open-source project',
    context: 'Node.js · Express · 37 tests · Docker',
    icon: 'hammer-outline',
    summary:
      'A vehicle auction backend built around the hard parts of bidding: simultaneous bids, last-second sniping, retried requests and notifications that must never slow a bid down.',
    highlight: 'Try it in the live API playground below',
    problem:
      'Auction systems look simple until two people bid in the same millisecond, a phone on a weak signal sends the same bid twice, or someone waits for the last second to win. I wanted a small, readable code base that handles all of that correctly, with tests that prove it.',
    approach: [
      'Optimistic locking on a version column: a write that loses the race gets 409 bid_conflict instead of silently overwriting.',
      'Anti-sniping: a bid in the final two minutes extends the close by two minutes.',
      'Idempotency-Key header: a retried request returns the first result; a reused key with a different amount is refused.',
      'An event bus (a stand-in for Azure Service Bus) decouples outbid/win notifications and the audit log, with retries and a dead-letter queue.',
      'Also includes a fleet GPS telemetry ingest (202 Accepted, de-duplication, out-of-order handling) and Indonesian-style document numbering.',
      'HS256 JWT and scrypt on node:crypto, a MySQL schema that mirrors the in-memory repositories, OpenAPI docs, Docker + Nginx and CI.',
    ],
    outcome: [
      '37 automated tests (node:test + supertest) covering every bidding rule, token tampering, rate limiting and CORS.',
      'Runs with zero set-up; the seed always produces live, ending-soon, scheduled and closed auctions.',
    ],
    stack: ['Node.js', 'Express 5', 'JWT', 'Event-driven', 'OpenAPI', 'Docker', 'Nginx', 'GitHub Actions'],
    links: [
      { label: 'Source code', href: REPOS.api, icon: 'logo-github' },
    ],
    article: 'designing-a-bidding-engine',
  },
  {
    slug: 'ibid-azure-login-and-performance',
    title: 'IBID: Azure Login & API Performance',
    category: 'Backend',
    year: '2025 – now',
    role: 'Backend Developer',
    context: 'PT Serasi Autoraya (Astra International)',
    icon: 'shield-checkmark-outline',
    summary:
      'Authentication and performance work on IBID, an automotive auction platform that runs large-scale auctions every day.',
    problem:
      'Login problems were a steady source of support tickets, and some backend services had grown slow as the platform and its data grew.',
    approach: [
      'Integrated Azure credential-based login into the existing authentication flow, keeping existing accounts working during the switch.',
      'Refactored backend services and optimised heavy API endpoints: query tuning, eager loading and less work per request.',
      'Worked in Scrum with QA engineers and operations stakeholders, from requirement to release.',
    ],
    outcome: [
      'Login-related issues down 30%.',
      'System performance up 20% after the refactoring.',
    ],
    stack: ['Laravel', 'PHP', 'Azure', 'MySQL', 'REST APIs'],
    article: 'azure-sso-for-a-legacy-laravel-platform',
    confidential: true,
  },
  {
    slug: 'internal-operations-platforms',
    title: 'Internal Operations Platforms',
    category: 'Full stack',
    year: '2025 – now',
    role: 'Backend Developer',
    context: 'PT Serasi Autoraya (Astra International)',
    icon: 'grid-outline',
    summary:
      'Internal web platforms that replace manual, spreadsheet-driven processes for the operations teams around the auction business.',
    problem:
      'Operations teams were re-typing data between systems and tracking work by hand, which was slow and error-prone.',
    approach: [
      'Gathered requirements directly with operational teams and turned them into data models and workflows.',
      'Built and optimised the backend and admin interfaces, with validation at every step instead of after-the-fact checks.',
    ],
    outcome: ['Manual processes reduced by 25%.', 'Administrative work became faster and easier to audit.'],
    stack: ['Laravel', 'PHP', 'MySQL', 'SQL Server'],
    confidential: true,
  },
  {
    slug: 'fleet-gps-tracking',
    title: 'Fleet GPS Tracking',
    category: 'Cloud & IoT',
    year: '2024',
    role: 'IoT Engineer Intern',
    context: 'PT Serasi Autoraya (Astra International)',
    icon: 'navigate-outline',
    summary:
      'Real-time fleet monitoring: GPS trackers send telemetry to Azure, an Express.js service processes it, and a Flutter app shows every vehicle on the map.',
    problem:
      'Fleet and rental operations needed live visibility of their vehicles, and the telemetry pipeline had to cope with unreliable mobile connections and bursts of data.',
    approach: [
      'Devices send telemetry to Azure IoT Hub, which routes messages to Azure Service Bus.',
      'Express.js consumers process the messages and store positions and trips in MongoDB.',
      'A Flutter app shows live positions and vehicle status for operations staff.',
      'Prototyped connected-vehicle features and designed device communication workflows with the engineering team.',
    ],
    outcome: ['Telemetry delivery reliability and event-processing efficiency improved by 35%.'],
    stack: ['Flutter', 'Express.js', 'MongoDB', 'Azure IoT Hub', 'Azure Service Bus'],
    article: 'vehicle-telemetry-on-azure',
    confidential: true,
  },
  {
    slug: 'sourcing-management-system',
    title: 'Sourcing Management System 2.0',
    category: 'Backend',
    year: '2023',
    role: 'Backend Developer Intern',
    context: 'PT Serasi Autoraya (Astra International)',
    icon: 'cart-outline',
    summary: 'Backend features for the second version of the procurement (sourcing) system, alongside work on the IBID auction platform.',
    problem: 'Procurement steps depended on manual hand-offs, and recurring bugs were costing the team time every sprint.',
    approach: [
      'Built backend features in Laravel for the procurement workflow.',
      'Tracked down recurring bugs and performance problems through debugging and code optimisation.',
      'Set up Docker and Nginx for local development to match the deployed environment.',
    ],
    outcome: ['Procurement workflow efficiency up 20%.', 'Recurring bugs reduced by 25%.'],
    stack: ['Laravel', 'PHP', 'MySQL', 'Docker', 'Nginx'],
    article: 'docker-nginx-for-php-teams',
    confidential: true,
  },
  {
    slug: 'electronic-archive-system',
    title: 'Electronic Archive & Document Numbering',
    category: 'Full stack',
    year: '2022',
    role: 'IT Planning & Budgeting Intern · thesis',
    context: 'PT Pertamina Hulu Indonesia',
    icon: 'folder-open-outline',
    summary:
      'A web application for the IT division that issues document numbers automatically and keeps a searchable electronic archive.',
    problem:
      'Document numbers were assigned by hand and archives were kept on paper and shared folders, which made documents slow to find and numbers easy to duplicate.',
    approach: [
      'Designed the database and business process, then built the application in CodeIgniter 4.',
      'Automatic numbering per division and document type, plus upload, search and retrieval.',
      'Became my thesis at Politeknik STMI Jakarta.',
    ],
    outcome: ['Manual document processing reduced by 30%.'],
    stack: ['CodeIgniter 4', 'PHP', 'MySQL', 'Bootstrap'],
    confidential: true,
  },
  {
    slug: 'it-budget-dashboards',
    title: 'IT Budget Plan vs. Actual Dashboards',
    category: 'Full stack',
    year: '2021',
    role: 'IT Planning & Budgeting Intern',
    context: 'PT Pertamina Hulu Indonesia',
    icon: 'bar-chart-outline',
    summary: 'Dashboards that compare planned and realised IT costs, so budget owners see deviations without assembling reports by hand.',
    problem: 'Budget reports were compiled manually, so they arrived late and were hard to compare across periods.',
    approach: [
      'Processed and cleaned budgeting data, and automated the recurring steps.',
      'Built visual plan-vs-actual dashboards for the IT planning team.',
    ],
    outcome: ['Reporting clarity and decision-making efficiency improved by 40%.'],
    stack: ['Data processing', 'Data visualisation', 'Excel'],
    confidential: true,
  },
  {
    slug: 'human-motion-detection',
    title: 'Human Motion Detection with ESP32-CAM',
    category: 'Research',
    year: '2024',
    role: 'Undergraduate thesis',
    context: 'Universitas Brawijaya',
    icon: 'scan-outline',
    summary:
      'An embedded system that detects human presence with an LD2410 mmWave radar and sends a photo over Wi-Fi from an ESP32-CAM.',
    problem:
      'Passive infrared sensors miss people who stand still and trigger on heat sources. Radar can detect presence more reliably, and a photo tells the owner what actually happened.',
    approach: [
      'LD2410 24 GHz radar sensor for presence and motion detection.',
      'ESP32-CAM captures an image when a person is detected and transmits it over Wi-Fi.',
      'Firmware, wiring and testing designed and built as my undergraduate thesis.',
    ],
    outcome: ['Published in the Universitas Brawijaya repository (2024).'],
    stack: ['ESP32-CAM', 'LD2410', 'C++ (Arduino)', 'Wi-Fi'],
    links: [{ label: 'Repository', href: 'https://repository.ub.ac.id/id/eprint/235679/', icon: 'library-outline' }],
  },
  {
    slug: 'currency-authentication',
    title: 'Banknote Authentication with Arduino',
    category: 'Research',
    year: '2023',
    role: 'Project',
    context: 'Universitas Brawijaya',
    icon: 'cash-outline',
    summary: 'A low-cost tool that checks Indonesian Rupiah banknotes by measuring RGB colour intensity with LDR sensors.',
    problem: 'Checking banknotes by eye is unreliable; the project explored a cheap, measurable alternative.',
    approach: [
      'RGB light sources and LDR sensors turn colour intensity into voltages read by an Arduino Uno.',
      'Readings are compared against reference values for genuine notes.',
    ],
    outcome: ['A working prototype measuring voltage signatures per note.'],
    stack: ['Arduino Uno', 'LDR', 'RGB LED', 'C++'],
  },
  {
    slug: 'this-portfolio',
    title: 'This Portfolio',
    category: 'Full stack',
    year: '2026',
    role: 'Personal project',
    context: 'React Native · Expo Router',
    icon: 'phone-portrait-outline',
    summary:
      'One React Native code base that is exported as a static website and also runs as an iOS and Android app, with a live playground for my backend API.',
    problem: 'I wanted a portfolio that is itself a piece of full-stack work, not just a template with my name on it.',
    approach: [
      'Expo Router with static rendering: every page, case study and article is pre-rendered HTML with its own metadata.',
      'Responsive layout from one set of React Native components for phone, tablet and desktop.',
      'An API playground that calls the deployed Auction Platform API, with a built-in fallback when the API is asleep.',
    ],
    outcome: ['Fast static pages that are easy to host; the same code ships to app stores if needed.'],
    stack: ['React Native', 'Expo Router', 'TypeScript', 'Static export'],
    links: [{ label: 'Source code', href: REPOS.portfolio, icon: 'logo-github' }],
    article: 'react-native-portfolio-with-expo',
  },
];

export const projectBySlug = (slug: string) => projects.find((project) => project.slug === slug);
