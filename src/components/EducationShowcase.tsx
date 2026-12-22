import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { SectionLabel } from './SectionLabel';
import { Reveal } from './Reveal';

interface EduEntry {
  id: string;
  period: string;
  degree: string;
  institution: string;
  scoreNum: number;
  decimals: number;
  suffix: string;
  unit: string;
  ratio: number;
  note?: string;
  detail: string;
  highlight?: boolean;
}

const EDUCATION: EduEntry[] = [
  {
    id: 'btech',
    period: '2025 – Now',
    degree: 'B.Tech, Computer Science & Engineering',
    institution: 'Aligarh Muslim University (ZHCET) · 2nd Year',
    scoreNum: 9.19,
    decimals: 2,
    suffix: '',
    unit: 'CGPA',
    ratio: 0.919,
    detail: 'Coursework in DSA, OOP, DBMS & Software Engineering alongside CV, GeoAI research, and VyomikX.',
  },
  {
    id: 'diploma',
    period: '2022 – 2025',
    degree: 'Diploma in Computer Science & Engineering',
    institution: 'Aligarh Muslim University',
    scoreNum: 9.97,
    decimals: 2,
    suffix: '',
    unit: 'CGPA',
    ratio: 0.997,
    note: 'Department Topper',
    highlight: true,
    detail: 'Early hands-on start across C/C++, SQL, PHP, web development, and digital hardware before B.Tech.',
  },
  {
    id: 'inter',
    period: '2024',
    degree: 'Intermediate (PCM)',
    institution: 'NIOS — National Institute of Open Schooling',
    scoreNum: 79,
    decimals: 0,
    suffix: '%',
    unit: 'Score',
    ratio: 0.79,
    detail: 'Completed Physics, Chemistry, and Mathematics in parallel with full-time AMU Diploma studies.',
  },
  {
    id: 'highschool',
    period: '2022',
    degree: 'High School (Class X)',
    institution: 'Vishwa Bharti Public School',
    scoreNum: 96,
    decimals: 0,
    suffix: '%',
    unit: 'Score',
    ratio: 0.96,
    note: 'School Topper',
    highlight: true,
    detail: 'Finished as school topper and chose an early specialized path into computer science.',
  },
];

function ScoreCounter({
  value,
  decimals,
  suffix,
  active,
}: {
  value: number;
  decimals: number;
  suffix: string;
  active: boolean;
}) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!active) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value);
      return;
    }

    let rafId = 0;
    const duration = 1400; // clearly visible smooth count-up
    const start = performance.now();

    const step = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      // Smooth easeOutQuart so numbers accelerate fast then land crisply
      const eased = 1 - Math.pow(1 - p, 4);
      setDisplay(value * eased);
      if (p < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setDisplay(value);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [active, value]);

  return (
    <>
      {display.toFixed(decimals)}
      {suffix}
    </>
  );
}

export function EducationShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          obs.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: '0px 0px -30px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section ref={sectionRef} id="education" className="mt-24 scroll-mt-24 border-t border-line pt-16">
      <Reveal>
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <SectionLabel index="03" label="Education" />
            <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Academic track
            </h2>
          </div>
          <p className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted">
            Click any row for details
          </p>
        </div>
      </Reveal>

      {/* Lightweight scroll-animated hairline ledger */}
      <div className="mt-10 border-t border-line">
        {EDUCATION.map((entry, idx) => {
          const isOpen = openId === entry.id;
          const isHovered = hoveredId === entry.id;
          const lit = isOpen || isHovered;

          return (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.55, delay: idx * 0.09, ease: [0.22, 1, 0.36, 1] }}
              onMouseEnter={() => setHoveredId(entry.id)}
              onMouseLeave={() => setHoveredId(null)}
              className={`group relative border-b border-line transition-colors duration-200 ${
                lit ? 'bg-surface-soft/55' : 'bg-transparent'
              }`}
            >
              <button
                type="button"
                onClick={() => setOpenId((prev) => (prev === entry.id ? null : entry.id))}
                aria-expanded={isOpen}
                className="grid w-full items-baseline gap-2 px-2 py-6 text-left sm:grid-cols-[132px_1fr_auto] sm:gap-6 sm:px-3"
              >
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                  {entry.period}
                </span>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5 transition-transform duration-200 group-hover:translate-x-1">
                    <h3 className="font-display text-xl font-semibold text-ink transition-colors group-hover:text-accent sm:text-[22px]">
                      {entry.degree}
                    </h3>
                    {entry.note && (
                      <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-star">
                        · {entry.note}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-muted transition-transform duration-200 group-hover:translate-x-1">
                    {entry.institution}
                  </p>
                </div>

                <div className="flex items-center gap-3.5 sm:justify-end">
                  <div className="flex items-baseline gap-1.5">
                    <span
                      className={`font-display text-3xl font-bold tracking-tight tabular-nums sm:text-4xl ${
                        entry.highlight ? 'text-star' : 'text-ink'
                      }`}
                    >
                      <ScoreCounter
                        value={entry.scoreNum}
                        decimals={entry.decimals}
                        suffix={entry.suffix}
                        active={inView}
                      />
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                      {entry.unit}
                    </span>
                  </div>

                  <span
                    aria-hidden="true"
                    className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line-strong text-muted transition-all duration-200 ${
                      isOpen
                        ? 'rotate-45 border-accent-border text-accent'
                        : 'group-hover:border-accent-border group-hover:text-accent'
                    }`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </span>
                </div>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    className="overflow-hidden"
                  >
                    <p className="max-w-2xl px-2 pb-5 text-sm leading-relaxed text-muted sm:px-3 sm:pl-[168px]">
                      {entry.detail}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Hairline ratio progress underline draws smoothly on scroll entry */}
              <motion.div
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                animate={inView ? { scaleX: entry.ratio } : { scaleX: 0 }}
                transition={{ duration: 0.9, delay: 0.14 + idx * 0.1, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  transformOrigin: 'left center',
                  backgroundColor: entry.highlight ? 'var(--star)' : 'var(--accent)',
                  opacity: lit ? 0.92 : 0.28,
                }}
                className="pointer-events-none absolute right-0 bottom-0 left-0 h-[1.5px] transition-opacity duration-200"
              />
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
