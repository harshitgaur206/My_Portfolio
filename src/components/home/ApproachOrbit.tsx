import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

const PRINCIPLES = [
  {
    num: '01',
    title: 'Observe',
    tagline: 'Listen before building',
    text: 'Understand the real problem and the people around it before opening a blank editor.',
    note: 'Clarity starts with watching quietly and asking the right simple questions.',
    angle: 0,
  },
  {
    num: '02',
    title: 'Simplify',
    tagline: 'Cut the noise early',
    text: 'Start with the smallest clear shape. Complexity is easy to add later; clarity rarely is.',
    note: 'Every line removed is one less thing that can confuse someone later.',
    angle: 90,
  },
  {
    num: '03',
    title: 'Build',
    tagline: 'Care about the craft',
    text: 'Ship thoughtful details — responsive layouts, steady performance, and clean readable code.',
    note: 'Good software feels effortless even when a lot of thought sits underneath.',
    angle: 180,
  },
  {
    num: '04',
    title: 'Refine',
    tagline: 'Improve quietly',
    text: 'Test the quiet edge cases, listen honestly, and keep improving one iteration at a time.',
    note: 'The difference between fine and memorable usually lives in the last 10%.',
    angle: 270,
  },
] as const;

const DIAL_STATIONS = [
  { idx: 0, style: { top: '0%', left: '50%', transform: 'translate(-50%, -50%)' } },
  { idx: 1, style: { top: '50%', left: '100%', transform: 'translate(-50%, -50%)' } },
  { idx: 2, style: { top: '100%', left: '50%', transform: 'translate(-50%, -50%)' } },
  { idx: 3, style: { top: '50%', left: '0%', transform: 'translate(-50%, -50%)' } },
] as const;

/**
 * Swiss editorial Compass Dial + borderless hairline accordion replacing the
 * generic 4-box tab stepper. Clicking any orbital station or row smoothly
 * rotates the brass needle and slides the active step counter.
 */
export function ApproachOrbit() {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = PRINCIPLES[activeIdx];

  return (
    <div className="mt-7 grid min-w-0 items-center gap-6 lg:mt-10 lg:grid-cols-12 lg:gap-14">
      {/* Mobile / Tablet Compact 4-Step Rail (keeps entire section crisp inside one phone screen) */}
      <div className="min-w-0 lg:hidden">
        <div
          role="group"
          aria-label="Work approach steps"
          className="grid grid-cols-4 gap-1 rounded-full border border-line-strong bg-surface/85 p-1"
        >
          {PRINCIPLES.map((step, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={step.num}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveIdx(idx)}
                className={`relative min-h-[38px] rounded-full px-1 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] transition-colors ${
                  active ? 'text-accent-ink' : 'text-muted hover:text-ink'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="approach-mobile-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-accent"
                  />
                )}
                <span className="relative z-10 tabular-nums">{step.num}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop Left: Quiet Engineering Compass Dial */}
      <div className="hidden flex-col items-center lg:col-span-5 lg:flex">
        <div className="relative h-[220px] w-[220px] sm:h-[260px] sm:w-[260px]">
          {/* Hairline degree ticks + concentric guide circles */}
          <svg viewBox="0 0 260 260" className="h-full w-full" aria-hidden="true">
            <circle cx="130" cy="130" r="108" fill="none" stroke="var(--border-strong)" strokeWidth="1.2" />
            <circle
              cx="130"
              cy="130"
              r="76"
              fill="none"
              stroke="var(--border)"
              strokeWidth="1"
              strokeDasharray="3 7"
            />
            {Array.from({ length: 24 }, (_, i) => {
              const rad = (i * 15 * Math.PI) / 180;
              const isMajor = i % 6 === 0;
              const r1 = isMajor ? 94 : 101;
              const r2 = 108;
              return (
                <line
                  key={i}
                  x1={130 + Math.sin(rad) * r1}
                  y1={130 - Math.cos(rad) * r1}
                  x2={130 + Math.sin(rad) * r2}
                  y2={130 - Math.cos(rad) * r2}
                  stroke={isMajor ? 'var(--accent)' : 'var(--border-strong)'}
                  strokeWidth={isMajor ? '1.8' : '1'}
                />
              );
            })}
          </svg>

          {/* Smooth spring-rotating compass needle */}
          <motion.div
            aria-hidden="true"
            animate={{ rotate: current.angle }}
            transition={{ type: 'spring', stiffness: 130, damping: 18 }}
            className="pointer-events-none absolute inset-0"
          >
            <span className="absolute top-[13%] left-1/2 h-[37%] w-[2px] -translate-x-1/2 rounded-full bg-gradient-to-t from-transparent via-accent/80 to-accent" />
          </motion.div>

          {/* Central sliding numeral badge */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="flex h-[96px] w-[96px] flex-col items-center justify-center rounded-full border border-line-strong bg-surface shadow-[var(--shadow-card)] sm:h-[112px] sm:w-[112px]">
              <div className="relative h-10 overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={current.num}
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -20, opacity: 0 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="block font-display text-3xl font-bold leading-10 text-ink tabular-nums sm:text-4xl"
                  >
                    {current.num}
                  </motion.span>
                </AnimatePresence>
              </div>
              <span className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.11em] text-accent">
                {current.title}
              </span>
            </div>
          </div>

          {/* 4 Clickable Orbital Stations (positioned accurately on the ring) */}
          <div className="pointer-events-none absolute inset-[8.4%]">
            {DIAL_STATIONS.map(({ idx, style }) => {
              const step = PRINCIPLES[idx];
              const active = idx === activeIdx;
              return (
                <button
                  key={step.num}
                  type="button"
                  aria-pressed={active}
                  aria-label={`Step ${step.num}: ${step.title}`}
                  onClick={() => setActiveIdx(idx)}
                  style={style}
                  className={`pointer-events-auto absolute inline-flex h-10 w-10 items-center justify-center rounded-full border font-mono text-[10px] font-semibold transition-all duration-200 ${
                    active
                      ? 'scale-110 border-accent bg-accent text-accent-ink shadow-[var(--shadow-accent)]'
                      : 'border-line-strong bg-surface text-muted hover:border-accent-border hover:text-ink'
                  }`}
                >
                  {step.num}
                </button>
              );
            })}
          </div>
        </div>

        <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.11em] text-muted tabular-nums">
          Step {current.num} / 04 · Click any station
        </p>
      </div>

      {/* Right: Borderless Editorial Hairline Accordion */}
      <div className="min-w-0 lg:col-span-7">
        <div className="border-b border-line">
          {PRINCIPLES.map((step, idx) => {
            const active = idx === activeIdx;
            return (
              <div
                key={step.num}
                className="relative border-t border-line py-4 sm:py-5"
              >
                {/* Sliding vertical active accent rail */}
                {active && (
                  <motion.span
                    layoutId="approach-active-rail"
                    transition={{ type: 'spring', stiffness: 280, damping: 28 }}
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-[2.5px] rounded-full bg-accent"
                  />
                )}

                <button
                  type="button"
                  aria-expanded={active}
                  onClick={() => setActiveIdx(idx)}
                  className="flex w-full items-baseline justify-between gap-4 pl-4 text-left transition-colors hover:text-accent sm:pl-5"
                >
                  <div className="flex min-w-0 items-baseline gap-3.5 sm:gap-5">
                    <span
                      className={`font-mono text-xs tabular-nums transition-colors ${
                        active ? 'font-semibold text-accent' : 'text-muted'
                      }`}
                    >
                      {step.num}
                    </span>
                    <div className="min-w-0">
                      <span
                        className={`font-display text-xl font-bold tracking-tight transition-colors sm:text-2xl ${
                          active ? 'text-ink' : 'text-ink/65'
                        }`}
                      >
                        {step.title}
                      </span>
                      <span className="ml-2.5 hidden font-mono text-[10px] uppercase tracking-[0.09em] text-muted sm:inline">
                        {step.tagline}
                      </span>
                    </div>
                  </div>
                  <span
                    aria-hidden="true"
                    className={`shrink-0 font-mono text-xs transition-transform duration-200 ${
                      active ? 'rotate-90 text-accent' : 'text-muted'
                    }`}
                  >
                    →
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {active && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="pt-3 pr-2 pb-1 pl-10 sm:pl-14">
                        <p className="text-sm leading-[1.72] text-muted sm:text-[15px]">
                          {step.text}
                        </p>
                        <p className="mt-2.5 font-serif text-[14px] italic text-ink/85">
                          &ldquo;{step.note}&rdquo;
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.09em] text-muted sm:inline">
            Observe → Simplify → Build → Refine
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.09em] text-muted tabular-nums sm:hidden">
            Step {current.num} / 04
          </span>
          <button
            type="button"
            onClick={() => setActiveIdx((prev) => (prev + 1) % PRINCIPLES.length)}
            className="inline-flex min-h-[38px] items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-accent transition hover:underline underline-offset-4"
          >
            <span>{activeIdx === PRINCIPLES.length - 1 ? 'Restart' : 'Next'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
