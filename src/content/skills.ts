export type SkillLevel = 'Comfortable' | 'Working' | 'Learning';

export interface SkillItem {
  name: string;
  level: SkillLevel;
}

export interface SkillGroup {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  items: SkillItem[];
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'programming',
    index: '01',
    title: 'Programming Languages',
    subtitle: 'Core languages used across software, AI, and hardware.',
    items: [
      { name: 'Python', level: 'Comfortable' },
      { name: 'TypeScript & JavaScript', level: 'Comfortable' },
      { name: 'C / C++', level: 'Working' },
      { name: 'SQL', level: 'Comfortable' },
      { name: 'PHP', level: 'Working' },
    ],
  },
  {
    id: 'frontend',
    index: '02',
    title: 'Frontend Development',
    subtitle: 'Accessible, responsive interfaces and component systems.',
    items: [
      { name: 'React', level: 'Comfortable' },
      { name: 'Next.js', level: 'Comfortable' },
      { name: 'Tailwind CSS', level: 'Comfortable' },
      { name: 'HTML & CSS', level: 'Comfortable' },
    ],
  },
  {
    id: 'backend-db',
    index: '03',
    title: 'Backend & Databases',
    subtitle: 'APIs, realtime streams, and relational storage.',
    items: [
      { name: 'FastAPI', level: 'Comfortable' },
      { name: 'WebSockets', level: 'Working' },
      { name: 'Flask-SocketIO', level: 'Working' },
      { name: 'SQLite', level: 'Comfortable' },
      { name: 'MySQL', level: 'Working' },
    ],
  },
  {
    id: 'ai-ml',
    index: '04',
    title: 'AI & Machine Learning',
    subtitle: 'Practical modeling, data pipelines, and geospatial workflows.',
    items: [
      { name: 'PyTorch', level: 'Working' },
      { name: 'scikit-learn', level: 'Working' },
      { name: 'NumPy & Pandas', level: 'Comfortable' },
      { name: 'Remote Sensing / GIS', level: 'Learning' },
    ],
  },
  {
    id: 'computer-vision',
    index: '05',
    title: 'Computer Vision',
    subtitle: 'Detection, tracking, and video inference pipelines.',
    items: [
      { name: 'Ultralytics YOLO', level: 'Working' },
      { name: 'ByteTrack', level: 'Working' },
      { name: 'OpenCV', level: 'Comfortable' },
      { name: 'FFmpeg', level: 'Working' },
    ],
  },
  {
    id: 'robotics-iot',
    index: '06',
    title: 'Robotics & IoT',
    subtitle: 'Microcontrollers, sensor fusion, and hardware outreach builds.',
    items: [
      { name: 'Arduino & ESP32', level: 'Working' },
      { name: 'MPU6050 IMU', level: 'Working' },
      { name: 'PID Control', level: 'Working' },
      { name: 'Drones / CanSat', level: 'Learning' },
    ],
  },
  {
    id: 'tools',
    index: '07',
    title: 'Developer Tools',
    subtitle: 'Version control, builds, and deployment workflows.',
    items: [
      { name: 'Git & GitHub', level: 'Comfortable' },
      { name: 'Linux', level: 'Working' },
      { name: 'Vercel', level: 'Working' },
      { name: 'Vite', level: 'Comfortable' },
    ],
  },
];
