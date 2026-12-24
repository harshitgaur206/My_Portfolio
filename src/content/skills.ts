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
    title: 'Programming',
    subtitle: 'Core languages used across software, AI, and hardware.',
    items: [
      { name: 'Python', level: 'Comfortable' },
      { name: 'TypeScript & JavaScript', level: 'Comfortable' },
      { name: 'C / C++', level: 'Working' },
      { name: 'SQL', level: 'Comfortable' },
    ],
  },
  {
    id: 'ai-data',
    index: '02',
    title: 'AI & Data',
    subtitle: 'Practical ML tooling, data pipelines, and modeling.',
    items: [
      { name: 'PyTorch', level: 'Working' },
      { name: 'OpenCV', level: 'Comfortable' },
      { name: 'scikit-learn', level: 'Working' },
      { name: 'NumPy & Pandas', level: 'Comfortable' },
    ],
  },
  {
    id: 'web-backend',
    index: '03',
    title: 'Web & Backend',
    subtitle: 'Modern interfaces, APIs, and realtime apps.',
    items: [
      { name: 'React & Next.js', level: 'Comfortable' },
      { name: 'FastAPI', level: 'Comfortable' },
      { name: 'Tailwind CSS', level: 'Comfortable' },
      { name: 'WebSockets', level: 'Working' },
    ],
  },
  {
    id: 'hardware-tools',
    index: '04',
    title: 'Hardware & Tools',
    subtitle: 'Embedded prototyping and shipping workflows.',
    items: [
      { name: 'Arduino & ESP32', level: 'Working' },
      { name: 'PID Control', level: 'Working' },
      { name: 'Git & GitHub', level: 'Comfortable' },
      { name: 'Vercel & Linux', level: 'Working' },
    ],
  },
];
