export type MentoringStage = 'Demo' | 'Hands-on' | 'Build';

export interface MentoringPhoto {
  id: string;
  stage: MentoringStage;
  title: string;
  caption: string;
  meta: string;
  /**
   * Drop your real image inside public/images/mentoring/
   * and set src e.g. '/images/mentoring/demo.jpg' (or share photos in chat).
   */
  src: string;
  alt: string;
}

export const MENTORING_STAGES: {
  id: MentoringStage;
  label: string;
  headline: string;
  description: string;
}[] = [
  {
    id: 'Demo',
    label: 'Demo',
    headline: 'Spark curiosity first',
    description:
      'Live demos with the 5/6-DOF teach-repeat robotic arm and F450 quadcopter turn abstract electronics into something students can see move immediately.',
  },
  {
    id: 'Hands-on',
    label: 'Hands-on',
    headline: 'Let students touch the hardware',
    description:
      'Walking school students through wiring sensors, reading serial outputs, and testing circuits side by side instead of lecturing from slides.',
  },
  {
    id: 'Build',
    label: 'Build',
    headline: 'Leave builders behind',
    description:
      'Pairing visits with open-hardware documentation on vyomikx.in so curious students can revisit concepts and build their own projects afterward.',
  },
];

export const MENTORING_PHOTOS: MentoringPhoto[] = [
  {
    id: 'demo-session',
    stage: 'Demo',
    title: 'Live Robotics Demonstration',
    caption: 'Showcasing the robotic arm & F450 quadcopter during VyomikX school outreach visits.',
    meta: 'VyomikX · School Outreach',
    src: '/images/mentoring/demo.webp',
    alt: 'Harshit explaining VyomikX at the whiteboard with robotic arm and drone rigs on the desk',
  },
  {
    id: 'hands-on-session',
    stage: 'Hands-on',
    title: 'Hands-On Circuit Mentoring',
    caption: 'Guiding students through breadboards, sensors, and real-time troubleshooting at the desk.',
    meta: 'VyomikX · Interactive Workshop',
    src: '/images/mentoring/hands-on.webp',
    alt: 'Hands-on electronics bench with Arduino, breadboards, multimeter, and students assembling a rover',
  },
  {
    id: 'build-session',
    stage: 'Build',
    title: 'Outreach Group & Q&A',
    caption: 'Wrapping up sessions with open Q&A and mentoring 100+ school students across visits.',
    meta: '100+ Students Mentored · AMU',
    src: '/images/mentoring/outreach.webp',
    alt: 'Harshit speaking on microphone to school students outdoors during a VyomikX robotics outreach visit',
  },
];
