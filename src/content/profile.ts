export const profile = {
  name: 'Imron Athoriq Firjatulloh',
  shortName: 'Imron',
  initials: 'IAF',
  role: 'Backend Engineer',
  employer: 'PT Serasi Autoraya (Astra International)',
  location: 'Jakarta, Indonesia',
  email: 'imronarth@gmail.com',
  linkedin: 'https://www.linkedin.com/in/imronaf/',
  github: 'https://github.com/imronarth',
  // public URL of the deployed site; used for canonical links and on native to open files
  siteUrl: process.env.EXPO_PUBLIC_SITE_URL ?? 'https://artysficial.github.io/imronarth-portfolio',
  cv: '/Imron-Athoriq-Firjatulloh-CV.pdf',
  availability: 'Open to backend and full-stack roles',

  headline: ['Building backends', 'that keep the', 'business moving.'],
  intro:
    'Backend engineer in Indonesia’s automotive sector. I build and run the APIs, integrations and cloud services ' +
    'behind a large vehicle auction platform, and before that I connected fleet vehicles to the cloud.',

  philosophy:
    'Good backend work is mostly invisible. Auctions close on time, trucks show up on the map, the login just works, ' +
    'and nobody has to think about why.',
  about: [
    'I am a backend engineer at PT Serasi Autoraya, part of the Astra International group, where I maintain and extend ' +
      'the services and APIs of IBID, the company’s automotive auction platform. My recent work covers authentication ' +
      '(moving users to Azure credential-based login), API performance, and internal platforms that replace manual work.',
    'Earlier I built cloud IoT services that move vehicle telemetry through Azure IoT Hub and Service Bus into a ' +
      'Flutter tracking app, and Laravel features for procurement. I studied both Information Systems and Instrumentation ' +
      'Engineering, so I am comfortable anywhere from a database index to an ESP32 on a breadboard.',
    'I care about turning business requirements into systems that are simple to operate, and I work in Scrum teams with ' +
      'developers, QA and the operations people who use what we build.',
  ],

  stats: [
    { value: '30%', label: 'fewer login issues after moving to Azure credential-based login' },
    { value: '20%', label: 'faster backend after refactoring services and APIs' },
    { value: '25%', label: 'less manual work through internal operations platforms' },
    { value: '35%', label: 'more efficient telemetry processing on Azure IoT' },
    { value: '40%', label: 'clearer budget reporting with plan-vs-actual dashboards' },
    { value: '3.89', label: 'GPA in Information Systems, Politeknik STMI Jakarta' },
  ],

  services: [
    {
      icon: 'server-outline',
      title: 'Backend & API engineering',
      text: 'REST APIs in Laravel and Express.js, designed for the edge cases: concurrency, retries, validation and clear errors.',
    },
    {
      icon: 'key-outline',
      title: 'Authentication & integration',
      text: 'Single sign-on with Azure credentials, JWT, and integrations between internal systems that used to rely on spreadsheets.',
    },
    {
      icon: 'cloud-outline',
      title: 'Cloud & IoT',
      text: 'Device-to-cloud pipelines with Azure IoT Hub and Service Bus, from the GPS tracker to the map in a mobile app.',
    },
    {
      icon: 'speedometer-outline',
      title: 'Performance & reliability',
      text: 'Profiling slow endpoints, fixing N+1 queries and indexes, and Docker + Nginx set-ups that match production.',
    },
  ],
} as const;

export const navItems = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'writing', label: 'Writing' },
  { id: 'api', label: 'Live API' },
  { id: 'contact', label: 'Contact' },
] as const;

export type SectionId = (typeof navItems)[number]['id'] | 'top' | 'foundations' | 'publications';
