/**
 * Single constant file powering the StatusStrip and the Home "Now" panel.
 * Update this monthly so the portfolio stays alive.
 */
export const NOW_DATA = {
  updated: 'December 2026',
  status: 'open to internships',
  nowShort: 'Looking for internships',
  items: [
    {
      label: 'Building',
      title: 'Portfolio v2 & VyomikX docs',
      detail: 'Shipping this Constellation portfolio with full technical case studies while refining open-hardware docs for VyomikX.',
    },
    {
      label: 'Researching',
      title: 'GeoAI & Soil Temperature (IGP)',
      detail: 'Extending my afternoon-to-night LST transferability study toward regional soil temperature modeling across the Indo-Gangetic Plain.',
    },
    {
      label: 'Exploring',
      title: 'Teach-repeat robotic arm control',
      detail: 'Iterating on OpenCV hand-tracking kinematics and smoother joint interpolation for the VyomikX 6-DOF/5-DOF arm.',
    },
  ],
} as const;
