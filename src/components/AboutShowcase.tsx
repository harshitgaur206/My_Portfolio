import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Compass, Cpu, Layers, Radio } from 'lucide-react';
import { SectionLabel } from './SectionLabel';
import { Reveal } from './Reveal';

type LensId = 'overview' | 'engineering' | 'robotics';

interface LensContent {
  id: LensId;
  label: string;
  icon: typeof Compass;
  headline: string;
  paragraphs: string[];
  metricLabel: string;
  metricValue: string;
  ctaLabel: string;
  ctaTo: string;
}

const LENSES: LensContent[] = [
  {
    id: 'overview',
    label: 'Overview',
    icon: Compass,
    headline: 'Building where code meets the physical world.',
    paragraphs: [
      'I’m Harshit Gaur, a second-year B.Tech Computer Science student at ZHCET, Aligarh Muslim University. Before B.Tech, I completed a Diploma in CS at AMU (9.97 CGPA, department topper) — giving me an early hands-on start across software, databases, and hardware.',
      'I gravitate toward problems that leave the browser tab: moving conveyor-belt cameras, satellite land-temperature modeling across North India, and robots built to balance and teach.',
    ],
    metricLabel: 'Looking for',
    metricValue: 'SWE / AI Internships',
    ctaLabel: 'Full story & timeline',
    ctaTo: '/about',
  },
  {
    id: 'engineering',
    label: 'Engineering',
    icon: Layers,
    headline: 'Systems built to survive messy inputs.',
    paragraphs: [
      'During my AI R&D internship at OptiExacta Labs LLP, I engineered a full-stack conveyor belt counting dashboard combining FastAPI, YOLO, ByteTrack, OpenCV, and Next.js/TypeScript across image, video, browser WebSocket, and RTSP feeds.',
      'Most bugs live outside model weights — frame backpressure, auto-reconnect loops, SQLite deduplication, and clean role-based access control (as in TrackSelf and vyomikx.in).',
    ],
    metricLabel: 'Shipped Production',
    metricValue: 'FastAPI · Next.js · SQL',
    ctaLabel: 'Explore case studies',
    ctaTo: '/projects',
  },
  {
    id: 'robotics',
    label: 'Robotics',
    icon: Cpu,
    headline: 'Control loops learned on the workbench.',
    paragraphs: [
      'Through VyomikX at ZHCET, I lead software/web architecture (vyomikx.in) and contribute to physical rigs — including a 6-DOF/5-DOF teach-repeat robotic arm driven by OpenCV hand tracking and Flask-SocketIO, plus an F450 quadcopter.',
      'I also built a two-wheel Arduino self-balancing robot with MPU6050 sensor fusion and PID tuning, and helped mentor 100+ school students across outreach visits.',
    ],
    metricLabel: 'Outreach Reach',
    metricValue: '100+ Students Mentored',
    ctaLabel: 'See robotics build',
    ctaTo: '/projects/self-balancing-robot',
  },
];

const ORBIT_NODES = [
  {
    id: 'school',
    x: 24,
    y: 86,
    year: '2022',
    score: '96%',
    title: 'High School Topper',
    place: 'Vishwa Bharti Public School',
  },
  {
    id: 'diploma',
    x: 118,
    y: 44,
    year: '2025',
    score: '9.97',
    title: 'Diploma CSE Dept. Topper',
    place: 'Aligarh Muslim University',
  },
  {
    id: 'btech',
    x: 214,
    y: 26,
    year: 'NOW',
    score: '9.19',
    title: 'B.Tech CSE (2nd Year)',
    place: 'ZHCET, AMU',
  },
] as const;

const PROOF_TILES = [
  {
    org: 'OptiExacta Labs LLP',
    role: 'AI R&D Intern · 2026',
    detail: 'YOLO + ByteTrack · RTSP/WS · SQLite',
    to: '/projects/oe-conveyor-belt',
  },
  {
    org: 'India Space Lab',
    role: 'Summer Trainee · 2026',
    detail: 'Drones · CanSat/CubeSat · Remote Sensing',
    to: '/about',
  },
  {
    org: 'VyomikX (AMU)',
    role: 'Web & Architecture Lead',
    detail: 'vyomikx.in · 5/6-DOF Arm · 100+ Mentored',
    to: '/projects/vyomikx',
  },
] as const;

const EXPLORE_LINKS = [
  { label: 'About Me', to: '/about' },
  { label: 'Projects', to: '/projects' },
  { label: 'Resume', to: '/resume' },
  { label: 'Contact', to: '/contact' },
] as const;

export function AboutShowcase() {
  const [activeLens, setActiveLens] = useState<LensId>('overview');
  const [activeOrbitId, setActiveOrbitId] = useState<string>('diploma');

  const lens = LENSES.find((l) => l.id === activeLens) ?? LENSES[0];
  const activeOrbit = ORBIT_NODES.find((n) => n.id === activeOrbitId) ?? ORBIT_NODES[1];

  return (
    <section id="about" className="section-space scroll-mt-16 border-b border-line bg-bg-alt">
      <div className="container-star">
        {/* Header + Interactive Lens Switcher */}
        <Reveal>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <SectionLabel index="02" label="About Me" />
              <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                Pick a lens to read my story
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="About me perspective switcher"
              className="no-scrollbar inline-flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-full border border-line-strong bg-surface p-1"
            >
              {LENSES.map((item) => {
                const active = activeLens === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveLens(item.id)}
                    className={`relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.06em] transition-colors ${
                      active ? 'text-bg' : 'text-muted hover:text-ink'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="about-lens-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-ink"
                      />
                    )}
                    <Icon className={`relative z-10 h-3 w-3 ${active ? 'text-accent' : ''}`} />
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* Signature Asymmetric Bento Deck */}
        <div className="mt-10 grid gap-5 lg:grid-cols-12">
          {/* Card A: Interactive Story Panel (7 cols) */}
          <Reveal className="lg:col-span-7">
            <div className="flex h-full flex-col justify-between rounded-2xl border border-line bg-surface p-5 sm:p-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={lens.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                >
                  <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-star">
                    {lens.label} Lens
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-semibold leading-snug tracking-tight text-ink sm:text-[28px]">
                    {lens.headline}
                  </h3>
                  <div className="mt-4 space-y-3.5 text-[15px] leading-[1.72] text-muted sm:text-base">
                    {lens.paragraphs.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                    {lens.metricLabel}
                  </p>
                  <p className="mt-0.5 font-display text-base font-semibold text-accent">
                    {lens.metricValue}
                  </p>
                </div>

                <Link
                  to={lens.ctaTo}
                  className="inline-flex items-center gap-2 rounded-full border border-accent-border bg-accent-soft px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-accent transition-colors hover:border-accent"
                >
                  <span>{lens.ctaLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </Reveal>

          {/* Right stacked column (5 cols): Trajectory Arc + Coordinates Card */}
          <div className="flex flex-col gap-5 lg:col-span-5">
            {/* Card B: Interactive Academic Trajectory Constellation Arc */}
            <Reveal delay={0.05}>
              <div className="rounded-2xl border border-line bg-surface p-6">
                <div className="flex items-center justify-between">
                  <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                    Academic Trajectory
                  </p>
                  <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-star">
                    Hover nodes
                  </span>
                </div>

                <svg
                  viewBox="0 0 240 108"
                  className="mt-3 w-full overflow-visible"
                  role="group"
                  aria-label="Academic score progression from high school to AMU diploma to B.Tech CSE"
                >
                  {/* Subtle baseline grid */}
                  <line x1="8" y1="92" x2="232" y2="92" stroke="var(--border)" strokeDasharray="3 4" />
                  {/* Curved constellation trajectory */}
                  <path
                    d="M 24 86 Q 74 52, 118 44 T 214 26"
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="1.8"
                    strokeOpacity="0.65"
                  />

                  {ORBIT_NODES.map((node) => {
                    const selected = activeOrbitId === node.id;
                    return (
                      <g
                        key={node.id}
                        role="button"
                        tabIndex={0}
                        aria-label={`${node.title} (${node.score})`}
                        onMouseEnter={() => setActiveOrbitId(node.id)}
                        onFocus={() => setActiveOrbitId(node.id)}
                        onClick={() => setActiveOrbitId(node.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setActiveOrbitId(node.id);
                          }
                        }}
                        className="cursor-pointer outline-none"
                      >
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={selected ? 12 : 7}
                          fill={selected ? 'var(--star)' : 'var(--accent)'}
                          opacity={selected ? 0.18 : 0.08}
                          className="transition-all duration-200"
                        />
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={selected ? 4.8 : 3.4}
                          fill={selected ? 'var(--star)' : 'var(--accent)'}
                          className="transition-all duration-200"
                        />
                        <text
                          x={node.x}
                          y={node.y - 10}
                          textAnchor="middle"
                          fill={selected ? 'var(--star)' : 'var(--text)'}
                          fontSize="10"
                          fontWeight="600"
                          fontFamily="'JetBrains Mono', monospace"
                        >
                          {node.score}
                        </text>
                        <text
                          x={node.x}
                          y="104"
                          textAnchor="middle"
                          fill="var(--muted)"
                          fontSize="8.5"
                          fontFamily="'JetBrains Mono', monospace"
                        >
                          {node.year}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                <div className="mt-3 rounded-xl border border-line bg-surface-soft px-4 py-3">
                  <p className="font-display text-sm font-semibold text-ink">{activeOrbit.title}</p>
                  <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
                    {activeOrbit.place} · <span className="text-star">{activeOrbit.score}</span>
                  </p>
                </div>
              </div>
            </Reveal>

            {/* Card C: Coordinates & Signal Telemetry */}
            <Reveal delay={0.1}>
              <div className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-5">
                <div className="min-w-0">
                  <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.08em] text-accent">
                    <Radio className="h-3.5 w-3.5" />
                    <span>Signal Active</span>
                  </div>
                  <p className="mt-1.5 font-display text-base font-semibold text-ink">
                    ZHCET, Aligarh Muslim University
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-muted">
                    27.91° N · 78.08° E · India
                  </p>
                </div>

                {/* Minimal orbital badge */}
                <div
                  aria-hidden="true"
                  className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-line-strong bg-surface-soft"
                >
                  <span className="h-9 w-9 rounded-full border border-dashed border-accent-border motion-safe:animate-[spin_18s_linear_infinite]" />
                  <span
                    style={{ boxShadow: 'var(--shadow-star)' }}
                    className="absolute h-2.5 w-2.5 rounded-full bg-star"
                  />
                </div>
              </div>
            </Reveal>
          </div>

          {/* Bottom row: 3 Proof Tiles (spans 12 cols) */}
          <div className="grid gap-5 md:grid-cols-3 lg:col-span-12">
            {PROOF_TILES.map((tile, idx) => (
              <Reveal key={tile.org} delay={idx * 0.04}>
                <Link
                  to={tile.to}
                  className="star-card group flex h-full items-start justify-between gap-4 p-5"
                >
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-star">
                      {tile.role}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-semibold text-ink transition-colors group-hover:text-accent">
                      {tile.org}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted">{tile.detail}</p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
                </Link>
              </Reveal>
            ))}
          </div>

          {/* Quick Jump Launchpad Bar */}
          <Reveal className="lg:col-span-12">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-5 py-3.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                Jump into the constellation:
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {EXPLORE_LINKS.map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    className="rounded-full border border-line-strong bg-surface-soft px-3 py-1 font-mono text-[10px] uppercase tracking-[0.07em] text-ink transition-colors hover:border-accent-border hover:text-accent"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
