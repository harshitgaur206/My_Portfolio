import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Plus } from 'lucide-react';

interface ExpItem {
  num: string;
  navLabel: string;
  title: string;
  subtitle: string;
  meta: string;
  bulletsLabel: string;
  bullets: string[];
  detailLabel: string;
  detailText: string;
  stack?: string[];
  isLoading?: boolean;
}

const ITEMS: ExpItem[] = [
  {
    num: '01',
    navLabel: 'OptiExacta Labs LLP',
    title: 'AI Research & Development Intern',
    subtitle: 'Real-time computer vision & full-stack inference pipeline built for moving factory conveyors.',
    meta: 'OptiExacta Labs LLP · Jul 2026 – Oct 2026 · Bengaluru',
    bulletsLabel: 'What I built',
    bullets: [
      'Full-stack Cement Bag Detection & Counting dashboard (image, video, live streams)',
      'WebSocket browser-camera streaming with explicit frame backpressure',
      'RTSP ingestion with auto-reconnect and SQLite line-crossing deduplication',
    ],
    detailLabel: 'The technical detail',
    detailText:
      'Paired Ultralytics YOLO with ByteTrack so every cement bag maintains a persistent tracker ID across frames. Operators configure ROI polygons, confidence thresholds, and virtual counting lines directly inside the Next.js/TypeScript UI while FastAPI handles inference, OpenCV/FFmpeg video annotation, and SQLite state persistence to eliminate duplicate ID increments.',
    stack: ['Python', 'PyTorch', 'YOLO', 'ByteTrack', 'OpenCV', 'FastAPI', 'Next.js', 'SQLite'],
  },
  {
    num: '02',
    navLabel: 'India Space Lab (ISL)',
    title: 'Summer Intern & Technical Trainee',
    subtitle: 'Hands-on technical training spanning aerial systems, small satellites, and geospatial analysis.',
    meta: 'India Space Lab · Jun 2026 – Jul 2026 · Training Program',
    bulletsLabel: 'Modules completed',
    bullets: [
      'Advanced Drone Technology & flight safety fundamentals',
      'CanSat & CubeSat satellite architecture and mission concepts',
      'Rocketry Science, Remote Sensing & GIS, and Disaster Management',
    ],
    detailLabel: 'The technical detail',
    detailText:
      'Strengthened my hardware-to-geospatial foundation across sensing payloads, satellite data interpretation, and remote-sensing workflows — directly feeding into my Indo-Gangetic Plain clear-sky LST research and VyomikX F450 quadcopter outreach builds.',
    stack: ['Drones', 'CanSat / CubeSat', 'Remote Sensing', 'GIS', 'Rocketry'],
  },
  {
    num: '03',
    navLabel: 'Loading more soon…',
    title: 'Loading more soon…',
    subtitle: 'Currently looking for SWE, AI/ML, and Computer Vision internships where I can ship real systems.',
    meta: 'Open to opportunities · Available for internships & research teams',
    bulletsLabel: 'What I bring on day one',
    bullets: [
      'Real-time CV, PyTorch, YOLO/ByteTrack, and OpenCV pipelines',
      'Full-stack shipping with Next.js, React, TypeScript, FastAPI & SQL',
      'Hands-on Arduino/ESP32 robotics, strong DSA & 9.97 Diploma foundations',
    ],
    detailLabel: 'How to reach me fast',
    detailText:
      'I reply within 24–48 hours. You can grab my one-page PDF resume directly or send a quick note via the contact page — happy to share repo walkthroughs or jump on a brief call.',
    stack: ['SWE Intern', 'AI / CV Intern', 'Geospatial ML', 'Full-Stack'],
    isLoading: true,
  },
];

export function ExperienceShowcase() {
  const trackRef = useRef<HTMLElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [detailOpen, setDetailOpen] = useState(false);

  // Scroll automatically advances 01 -> 02 -> 03 across the sticky track (desktop)
  useEffect(() => {
    let rafId = 0;

    const updateFromScroll = () => {
      const el = trackRef.current;
      if (!el || window.innerWidth < 1024) return;
      const rect = el.getBoundingClientRect();
      const scrollable = el.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;

      const raw = Math.min(1, Math.max(0, -rect.top / scrollable));
      setProgress(raw);

      const nextIdx = raw < 0.34 ? 0 : raw < 0.68 ? 1 : 2;
      setActiveIdx((prev) => {
        if (prev !== nextIdx) {
          setDetailOpen(false);
          return nextIdx;
        }
        return prev;
      });
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateFromScroll);
    };

    updateFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Optional direct jump when clicking a left-side item
  const jumpToChapter = (idx: number) => {
    const el = trackRef.current;
    if (!el || window.innerWidth < 1024) {
      setActiveIdx(idx);
      setDetailOpen(false);
      return;
    }
    const scrollable = el.offsetHeight - window.innerHeight;
    const targets = [0.06, 0.5, 0.92];
    const targetTop = el.offsetTop + scrollable * targets[idx];
    window.scrollTo({ top: targetTop, behavior: 'smooth' });
  };

  const item = ITEMS[activeIdx];

  return (
    <section ref={trackRef} id="experience" className="relative mt-16 scroll-mt-16 lg:h-[260vh]">
      {/* Desktop: Sticky Scroll-Driven Editorial Stage */}
      <div className="hidden lg:sticky lg:top-0 lg:flex lg:min-h-[100svh] lg:items-center">
        <div className="w-full py-12">
          <div className="grid gap-14 lg:grid-cols-[0.42fr_0.58fr] lg:gap-16">
            {/* Left Column: Monumental Accent Numeral + Auto-Synced List */}
            <div className="flex min-h-[430px] flex-col justify-between gap-10">
              <div className="overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={item.num}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="font-display text-[clamp(5.6rem,11vw,9.4rem)] leading-[0.88] font-bold tracking-[-0.04em] text-accent tabular-nums"
                  >
                    {item.num}
                  </motion.p>
                </AnimatePresence>

                {item.isLoading && (
                  <p className="mt-3 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-star">
                    <span className="relative flex h-2 w-2" aria-hidden="true">
                      <span className="absolute inline-flex h-full w-full rounded-full bg-star opacity-70 motion-safe:animate-ping" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-star" />
                    </span>
                    <span>Looking for internships</span>
                  </p>
                )}
              </div>

              <div>
                {/* Subtle scroll progress bar */}
                <div aria-hidden="true" className="mb-5 h-[2px] w-48 overflow-hidden rounded-full bg-line">
                  <div
                    className="h-full bg-accent transition-[width] duration-100"
                    style={{ width: `${Math.max(12, Math.round(progress * 100))}%` }}
                  />
                </div>

                <nav aria-label="Experience chapters" className="space-y-3.5">
                  {ITEMS.map((entry, idx) => {
                    const active = idx === activeIdx;
                    return (
                      <button
                        key={entry.num}
                        type="button"
                        onClick={() => jumpToChapter(idx)}
                        aria-current={active ? 'true' : undefined}
                        className={`group flex w-full items-center gap-4 text-left transition-colors ${
                          active ? 'text-ink' : 'text-muted hover:text-ink'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`block h-[1.5px] shrink-0 transition-all duration-200 ${
                            active ? 'w-10 bg-accent' : 'w-4 bg-line-strong group-hover:w-7 group-hover:bg-muted'
                          }`}
                        />
                        <span className={`font-display text-lg ${active ? 'font-semibold' : 'font-medium'}`}>
                          {entry.navLabel}
                        </span>
                        {entry.isLoading && (
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full bg-star motion-safe:animate-pulse"
                          />
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>
            </div>

            {/* Right Column: Clean top hairline (NO "02 EXPERIENCE" pill badge) + Active Entry */}
            <div className="flex flex-col border-t border-line pt-8">
              <div className="flex-1">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={item.num}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-star">
                      {item.meta}
                    </p>

                    <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                      {item.title}
                    </h2>

                    <p className="mt-4 max-w-xl text-base leading-[1.7] text-muted sm:text-[17px]">
                      {item.subtitle}
                    </p>

                    <p className="mt-8 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                      {item.bulletsLabel}
                    </p>

                    <ul className="mt-4 space-y-3">
                      {item.bullets.map((bullet) => (
                        <li key={bullet} className="flex items-start gap-3.5 text-[15px] leading-relaxed text-ink/90">
                          <span
                            aria-hidden="true"
                            className="mt-2.5 block h-[1.5px] w-4 shrink-0 bg-accent"
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>

                    {item.isLoading && (
                      <div className="mt-8 flex flex-wrap items-center gap-3">
                        <Link
                          to="/contact"
                          className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-bg transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent hover:text-accent-ink"
                        >
                          <span>Hire / collaborate</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                        <Link
                          to="/resume"
                          className="inline-flex items-center gap-2 rounded-full border-2 border-ink/75 px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-ink transition-all duration-200 hover:-translate-y-0.5 hover:bg-ink hover:text-bg"
                        >
                          <span>Open resume PDF</span>
                        </Link>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Expandable "The technical detail" Accordion */}
              <div className="mt-10 border-t border-line pt-5">
                <button
                  type="button"
                  onClick={() => setDetailOpen((prev) => !prev)}
                  aria-expanded={detailOpen}
                  className="group flex w-full items-center justify-between gap-4 text-left"
                >
                  <span className="font-display text-base font-semibold text-ink transition-colors group-hover:text-accent">
                    {item.detailLabel}
                  </span>
                  <span
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line-strong text-muted transition-all duration-200 group-hover:border-accent-border group-hover:text-accent ${
                      detailOpen ? 'rotate-45 border-accent-border text-accent' : ''
                    }`}
                  >
                    <Plus className="h-4 w-4" />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {detailOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.24, ease: 'easeOut' }}
                      className="overflow-hidden"
                    >
                      <div className="pt-4 pb-1">
                        <p className="max-w-xl text-sm leading-[1.75] text-muted">{item.detailText}</p>
                        {item.stack && (
                          <div className="mt-4 flex flex-wrap gap-1.5">
                            {item.stack.map((tech) => (
                              <span
                                key={tech}
                                className="rounded-full border border-line bg-surface-soft px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-muted"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile / Tablet: Clean stacked natural-scroll editorial chapters with full technical details */}
      <div className="divide-y divide-line border-t border-line lg:hidden">
        {ITEMS.map((entry, idx) => {
          const mobileDetailOpen = activeIdx === idx && detailOpen;
          return (
            <div key={entry.num} className="py-10">
              <div className="flex items-baseline justify-between gap-4">
                <p className="font-display text-6xl leading-none font-bold tracking-[-0.04em] text-accent tabular-nums">
                  {entry.num}
                </p>
                {entry.isLoading && (
                  <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-star">
                    Open to internships
                  </span>
                )}
              </div>
              <p className="mt-4 font-mono text-[10.5px] uppercase tracking-[0.08em] text-star">
                {entry.meta}
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-ink">{entry.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">{entry.subtitle}</p>
              <ul className="mt-5 space-y-2.5">
                {entry.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-3 text-sm text-ink/90">
                    <span aria-hidden="true" className="mt-2 block h-[1.5px] w-3.5 shrink-0 bg-accent" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 border-t border-line/70 pt-4">
                <button
                  type="button"
                  aria-expanded={mobileDetailOpen}
                  onClick={() => {
                    if (activeIdx === idx) {
                      setDetailOpen((prev) => !prev);
                    } else {
                      setActiveIdx(idx);
                      setDetailOpen(true);
                    }
                  }}
                  className="flex w-full items-center justify-between gap-3 py-1 text-left"
                >
                  <span className="font-display text-sm font-semibold text-ink">
                    {entry.detailLabel}
                  </span>
                  <span
                    className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line-strong text-muted transition-transform duration-200 ${
                      mobileDetailOpen ? 'rotate-45 border-accent-border text-accent' : ''
                    }`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {mobileDetailOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.22 }}
                      className="overflow-hidden"
                    >
                      <p className="pt-3 text-sm leading-relaxed text-muted">{entry.detailText}</p>
                      {entry.stack && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {entry.stack.map((tech) => (
                            <span
                              key={tech}
                              className="rounded-full border border-line bg-surface-soft px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-muted"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {entry.isLoading && (
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    to="/contact"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-ink px-5 py-2 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-bg"
                  >
                    <span>Hire / collaborate</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    to="/resume"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-line-strong px-5 py-2 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-ink"
                  >
                    <span>Open resume</span>
                  </Link>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
