export const SITE = {
  name: 'Harshit Gaur',
  shortName: 'Harshit',
  monogram: 'HG',
  title: 'Harshit Gaur — AI, Software & Robotics',
  eyebrow: '// HARSHIT GAUR · B.TECH CSE · ZHCET, AMU',
  positioning: 'I build systems that see, sense and predict.',
  subline:
    'Second-year CS student at Aligarh Muslim University building real-time computer vision, geospatial ML models, full-stack software, and embedded robotics.',
  location: 'Aligarh · ZHCET, AMU',
  homeRegion: 'Aligarh / Delhi NCR, India',
  email: 'hgaur9368@gmail.com',
  phone: '+91 9368242569',
  github: 'https://github.com/harshitgaur206',
  githubHandle: 'harshitgaur206',
  linkedin: 'https://linkedin.com/in/harshit-gaur-7947a7315',
  linkedinHandle: 'harshit-gaur-7947a7315',
  vyomikx: 'https://vyomikx.in/',
  innoverse: 'https://innoverseamu.in/',
  resumePath: '/Harshit-Resume.pdf',
  resumeFileName: 'Harshit-Resume.pdf',
  /**
   * Drop your headshot at public/images/harshit.jpg (square crop, <150KB WebP/JPG)
   * and update this path to '/images/harshit.jpg' to replace the monogram frame.
   */
  photoPath: '' as string,
  formspreeEndpoint: (import.meta.env.VITE_FORMSPREE_URL as string | undefined) || '',
  replyTime: 'Usually within 24–48 hours.',
  openTo: ['SWE / AI Internships', 'Research Collaboration', 'Team Builds'],
} as const;

export const MARQUEE_TOOLS = [
  'Python',
  'PyTorch',
  'Ultralytics YOLO',
  'ByteTrack',
  'OpenCV',
  'FastAPI',
  'Next.js',
  'React',
  'TypeScript',
  'C++',
  'Arduino',
  'ESP32',
  'scikit-learn',
  'SQL',
  'Git',
] as const;

export const NAV_LINKS = [
  { label: 'About', to: '/about' },
  { label: 'Projects', to: '/projects' },
  { label: 'Me', to: '/life' },
  { label: 'Contact', to: '/contact' },
] as const;

export const EXPERIENCE = [
  {
    role: 'AI Research & Development Intern',
    org: 'OptiExacta Labs LLP',
    location: 'Bengaluru',
    period: 'Jul 2026 – Oct 2026',
    bullets: [
      'Built a full-stack conveyor belt cement bag detection and counting system with FastAPI, PyTorch, Ultralytics YOLO, ByteTrack, OpenCV, and Next.js/TypeScript across image, video, and live-stream inference.',
      'Implemented WebSocket browser-camera streaming with frame backpressure, RTSP camera ingestion with auto-reconnect, and a SQLite-backed line-crossing counter that prevents duplicate tracker-ID counts.',
    ],
  },
  {
    role: 'Summer Intern & Technical Trainee',
    org: 'India Space Lab (ISL)',
    location: 'Remote / Training',
    period: 'Jun 2026 – Jul 2026',
    bullets: [
      'Completed hands-on technical modules in advanced drone technology, CanSat & CubeSat satellite systems, rocketry science, remote sensing & GIS, and disaster management.',
    ],
  },
] as const;

export const LEADERSHIP = [
  {
    role: 'Software & Web Architecture Lead',
    org: 'VyomikX, ZHCET (AMU)',
    summary: 'Building open-access tooling, documentation, and web infrastructure (vyomikx.in) for student robotics builders — helping mentor 100+ school students across outreach visits.',
  },
  {
    role: 'Lead',
    org: 'Innoverse Club, ZHCET (AMU)',
    summary: 'Running technical initiatives, community sessions, and cross-year student collaboration.',
  },
  {
    role: 'Web Developer',
    org: 'CodeChef ZHCET (AMU)',
    summary: 'Developing and maintaining web platforms for the campus competitive programming chapter.',
  },
  {
    role: 'Event Hosting',
    org: 'Aligarh Muslim University',
    summary: 'Hosting campus technical events and student talks with clear pacing and stage presence.',
  },
] as const;

export const TIMELINE = [
  {
    date: 'Jun 2022',
    title: 'High School Topper (96%)',
    place: 'Vishwa Bharti Public School',
    detail: 'Wrapped up school at the top of my batch and decided to go straight into computer science early.',
  },
  {
    date: 'Aug 2022 – Jun 2025',
    title: 'Diploma in Computer Science & Engineering',
    place: 'Aligarh Muslim University · 9.97 / 10 CGPA',
    detail: 'Department topper. Built strong fundamentals in C++, DBMS, web development, and hardware before starting B.Tech.',
  },
  {
    date: 'Jul 2025 – Present',
    title: 'B.Tech in Computer Science & Engineering',
    place: 'ZHCET, Aligarh Muslim University · 9.19 / 10 CGPA',
    detail: 'Entered 2nd year focusing on computer vision, geospatial ML research, and student robotics through VyomikX and Innoverse.',
  },
  {
    date: 'Jun – Oct 2026',
    title: 'India Space Lab & OptiExacta Labs LLP',
    place: 'Remote Sensing, Drones & Industrial CV',
    detail: 'Trained in CanSat/CubeSat & GIS modules, then shipped a real-time conveyor belt cement bag detector during my AI R&D internship.',
  },
  {
    date: '2026',
    title: 'AMU LST Research & Smart India Hackathon',
    place: '3 SIH Problem Statements · Research Presented',
    detail: 'Presented clear-sky LST emulator transferability across 16 Indo-Gangetic Plain sites and submitted solutions for PS 26118, PS 26032, and PS 26004.',
  },
] as const;
