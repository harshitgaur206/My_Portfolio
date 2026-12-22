export type SkillLevel = 'Comfortable' | 'Working' | 'Learning';

export interface SkillItem {
  name: string;
  level: SkillLevel;
  proofLabel: string;
  proofTo: string;
}

export interface SkillGroup {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  items: SkillItem[];
}

/**
 * Every skill listed here links directly to a real project, research track, or build.
 * No fake percentage bars.
 */
export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'programming',
    index: '01',
    title: 'Programming',
    subtitle: 'Languages I write daily across ML, web systems, and microcontrollers.',
    items: [
      { name: 'Python', level: 'Comfortable', proofLabel: 'OE Conveyor Belt', proofTo: '/projects/oe-conveyor-belt' },
      { name: 'TypeScript / JavaScript', level: 'Comfortable', proofLabel: 'VyomikX', proofTo: '/projects/vyomikx' },
      { name: 'C / C++', level: 'Working', proofLabel: 'Self-Balancing Robot', proofTo: '/projects/self-balancing-robot' },
      { name: 'SQL', level: 'Comfortable', proofLabel: 'TrackSelf & SQLite', proofTo: '/projects/trackself' },
      { name: 'Java', level: 'Working', proofLabel: 'DSA / Core CS', proofTo: '/about' },
      { name: 'PHP', level: 'Working', proofLabel: 'TrackSelf', proofTo: '/projects/trackself' },
    ],
  },
  {
    id: 'ai-data',
    index: '02',
    title: 'AI, Vision & Data',
    subtitle: 'Real-time detection pipelines, tracking, and tabular geospatial modeling.',
    items: [
      { name: 'OpenCV', level: 'Comfortable', proofLabel: 'OE Conveyor Belt', proofTo: '/projects/oe-conveyor-belt' },
      { name: 'Ultralytics YOLO & ByteTrack', level: 'Comfortable', proofLabel: 'OE Conveyor Belt', proofTo: '/projects/oe-conveyor-belt' },
      { name: 'PyTorch', level: 'Working', proofLabel: 'OE Conveyor Belt', proofTo: '/projects/oe-conveyor-belt' },
      { name: 'scikit-learn', level: 'Working', proofLabel: 'AMU LST Study', proofTo: '/about' },
      { name: 'NumPy & Pandas', level: 'Comfortable', proofLabel: 'AMU LST Study', proofTo: '/about' },
      { name: 'Remote Sensing & GIS', level: 'Learning', proofLabel: 'India Space Lab', proofTo: '/about#experience' },
    ],
  },
  {
    id: 'web-backend',
    index: '03',
    title: 'Web & Backend',
    subtitle: 'Interfaces, low-latency streaming APIs, and persistent storage.',
    items: [
      { name: 'Next.js & React', level: 'Comfortable', proofLabel: 'VyomikX', proofTo: '/projects/vyomikx' },
      { name: 'FastAPI', level: 'Comfortable', proofLabel: 'OE Conveyor Belt', proofTo: '/projects/oe-conveyor-belt' },
      { name: 'WebSockets & RTSP', level: 'Working', proofLabel: 'OE Conveyor Belt', proofTo: '/projects/oe-conveyor-belt' },
      { name: 'Tailwind CSS', level: 'Comfortable', proofLabel: 'VyomikX', proofTo: '/projects/vyomikx' },
      { name: 'SQLite & MySQL', level: 'Comfortable', proofLabel: 'TrackSelf', proofTo: '/projects/trackself' },
      { name: 'Flask-SocketIO', level: 'Working', proofLabel: 'VyomikX Arm', proofTo: '/projects/vyomikx' },
    ],
  },
  {
    id: 'hardware-tools',
    index: '04',
    title: 'Hardware & Tools',
    subtitle: 'Physical builds, sensors, control loops, and shipping workflows.',
    items: [
      { name: 'Arduino', level: 'Comfortable', proofLabel: 'Self-Balancing Robot', proofTo: '/projects/self-balancing-robot' },
      { name: 'ESP32', level: 'Working', proofLabel: 'Hardware & About', proofTo: '/about' },
      { name: 'MPU6050 & PID Control', level: 'Working', proofLabel: 'Self-Balancing Robot', proofTo: '/projects/self-balancing-robot' },
      { name: 'Git & GitHub', level: 'Comfortable', proofLabel: 'Public Repos', proofTo: '/projects' },
      { name: 'Vercel & FFmpeg', level: 'Working', proofLabel: 'VyomikX / OE Belt', proofTo: '/projects/vyomikx' },
      { name: 'Linux basics', level: 'Working', proofLabel: 'Dev & Deployment', proofTo: '/about' },
    ],
  },
];
