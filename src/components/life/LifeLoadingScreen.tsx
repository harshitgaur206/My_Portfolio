import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface LifeLoadingScreenProps {
  /** Called once the loader finishes or is skipped. */
  onComplete: () => void;
}

const STATUS_LINES = [
  'Plotting 8 planets & live stars…',
  'Spinning up the globe…',
  'Tuning the Ladakh road…',
  'Queuing late-night vinyl…',
] as const;

const AMBIENT_STARS = [
  { left: '10%', top: '18%', size: 2.5, delay: 0.1, dur: 2.4, cross: false, accent: false },
  { left: '22%', top: '76%', size: 2, delay: 0.4, dur: 2.8, cross: false, accent: true },
  { left: '16%', top: '48%', size: 12, delay: 0.2, dur: 3.1, cross: true, accent: true },
  { left: '34%', top: '14%', size: 2, delay: 0.5, dur: 2.5, cross: false, accent: false },
  { left: '46%', top: '84%', size: 2.5, delay: 0.3, dur: 2.9, cross: false, accent: false },
  { left: '66%', top: '16%', size: 11, delay: 0.15, dur: 3.2, cross: true, accent: false },
  { left: '78%', top: '28%', size: 2, delay: 0.6, dur: 2.3, cross: false, accent: true },
  { left: '88%', top: '64%', size: 2.5, delay: 0.25, dur: 2.7, cross: false, accent: false },
  { left: '82%', top: '82%', size: 10, delay: 0.45, dur: 3.0, cross: true, accent: true },
  { left: '58%', top: '74%', size: 1.8, delay: 0.7, dur: 2.6, cross: false, accent: false },
  { left: '30%', top: '64%', size: 1.8, delay: 0.35, dur: 2.2, cross: false, accent: false },
  { left: '90%', top: '20%', size: 2, delay: 0.55, dur: 2.8, cross: false, accent: false },
] as const;

const TOTAL_MS = 2100;
const RING_RADIUS = 58;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function LifeLoadingScreen({ onComplete }: LifeLoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [statusIdx, setStatusIdx] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setProgress(100);
      const t = window.setTimeout(() => setVisible(false), 180);
      return () => {
        window.clearTimeout(t);
        document.body.style.overflow = prevOverflow;
      };
    }

    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / TOTAL_MS);
      // Smooth ease-out curve so it feels snappy and lands deliberately on 100%
      const eased = 1 - Math.pow(1 - t, 2.6);
      const pct = Math.round(eased * 100);
      setProgress(pct);
      setStatusIdx(Math.min(STATUS_LINES.length - 1, Math.floor(t * STATUS_LINES.length)));

      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        window.setTimeout(() => setVisible(false), 180);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const handleSkip = () => {
    setProgress(100);
    setVisible(false);
  };

  const dashOffset = RING_CIRCUMFERENCE * (1 - progress / 100);

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {visible && (
        <motion.div
          key="life-loader"
          role="status"
          aria-live="polite"
          aria-label="Loading Life apart from work"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[80] flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-bg px-6 text-center"
        >
          {/* Soft ambient celestial halo (theme-matched) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                'radial-gradient(circle at 50% 46%, var(--star-soft) 0%, transparent 48%), radial-gradient(circle at 50% 52%, var(--accent-soft) 0%, transparent 56%)',
            }}
          />

          {/* Subtle dot grid texture */}
          <div aria-hidden="true" className="blueprint-grid pointer-events-none absolute inset-0 opacity-45" />

          {/* Twinkling ambient stars & + sparkles */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {AMBIENT_STARS.map((star, idx) => (
              <motion.span
                key={idx}
                initial={{ opacity: 0.15, scale: 0.7 }}
                animate={{ opacity: [0.18, 0.85, 0.18], scale: [0.75, 1.15, 0.75] }}
                transition={{
                  duration: star.dur,
                  delay: star.delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                style={{ left: star.left, top: star.top }}
                className={`absolute select-none ${
                  star.accent ? 'text-accent' : 'text-star'
                } ${idx > 7 ? 'hidden sm:block' : ''}`}
              >
                {star.cross ? (
                  <span style={{ fontSize: star.size }} className="font-mono leading-none">
                    +
                  </span>
                ) : (
                  <span
                    style={{ width: star.size, height: star.size }}
                    className={`block rounded-full ${star.accent ? 'bg-accent' : 'bg-ink/70'}`}
                  />
                )}
              </motion.span>
            ))}
          </div>

          {/* Top-right Skip button */}
          <button
            type="button"
            onClick={handleSkip}
            className="absolute top-5 right-5 z-10 inline-flex items-center rounded-full border border-line-strong bg-surface/75 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted backdrop-blur-sm transition hover:border-accent hover:text-accent sm:top-7 sm:right-7"
          >
            Skip
          </button>

          {/* Centerpiece: Astrolabe / Orbital Compass */}
          <div className="relative z-10 flex flex-col items-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex h-40 w-40 items-center justify-center sm:h-44 sm:w-44"
            >
              {/* Outer dashed orbit */}
              <motion.svg
                viewBox="0 0 160 160"
                className="absolute inset-0 h-full w-full"
                animate={{ rotate: 360 }}
                transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
                aria-hidden="true"
              >
                <circle
                  cx="80"
                  cy="80"
                  r="72"
                  fill="none"
                  stroke="var(--border-strong)"
                  strokeWidth="1"
                  strokeDasharray="3 7"
                />
                <circle cx="80" cy="8" r="3.5" fill="var(--accent)" />
                <circle cx="152" cy="80" r="2.2" fill="var(--star)" />
              </motion.svg>

              {/* Progress ring */}
              <svg viewBox="0 0 140 140" className="absolute inset-2.5 h-[calc(100%-20px)] w-[calc(100%-20px)] -rotate-90" aria-hidden="true">
                <circle
                  cx="70"
                  cy="70"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="var(--border)"
                  strokeWidth="1.5"
                />
                <circle
                  cx="70"
                  cy="70"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={dashOffset}
                />
              </svg>

              {/* Counter-rotating inner ellipse */}
              <motion.svg
                viewBox="0 0 120 120"
                className="absolute inset-6 h-[calc(100%-48px)] w-[calc(100%-48px)]"
                animate={{ rotate: -360 }}
                transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
                aria-hidden="true"
              >
                <ellipse
                  cx="60"
                  cy="60"
                  rx="46"
                  ry="22"
                  fill="none"
                  stroke="var(--star-border)"
                  strokeWidth="1.2"
                  transform="rotate(-24 60 60)"
                />
                <circle cx="101" cy="42" r="3" fill="var(--star)" />
                <circle cx="19" cy="78" r="2.2" fill="var(--highlight)" />
              </motion.svg>

              {/* Breathing center star core */}
              <motion.div
                animate={{ scale: [0.92, 1.12, 0.92], opacity: [0.85, 1, 0.85] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                className="relative flex h-12 w-12 items-center justify-center rounded-full border border-accent-border bg-surface/90 shadow-[var(--shadow-card)]"
              >
                <span className="h-3 w-3 rounded-full bg-accent" style={{ boxShadow: '0 0 14px var(--accent)' }} />
              </motion.div>
            </motion.div>

            {/* Eyebrow badge */}
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08 }}
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface/80 px-3.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.12em] text-star backdrop-blur-sm"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-accent motion-safe:animate-ping" />
              <span>00 · Entering Orbit</span>
            </motion.p>

            {/* Main Headline: "Life apart from work" */}
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="mt-4 font-display text-[2.2rem] font-bold leading-[1.06] tracking-tight text-ink sm:text-5xl md:text-[3.5rem]"
            >
              Life{' '}
              <span className="text-accent">apart from work</span>
            </motion.h1>

            {/* Rotating micro-status line */}
            <div className="mt-3 flex h-6 items-center justify-center overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.p
                  key={statusIdx}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                  className="font-mono text-[11px] tracking-[0.06em] text-muted sm:text-xs"
                >
                  {STATUS_LINES[statusIdx]}
                </motion.p>
              </AnimatePresence>
            </div>

            {/* Thin progress bar + percentage */}
            <div className="mt-6 flex w-full max-w-[260px] flex-col items-center gap-2 sm:max-w-[300px]">
              <div className="h-[2px] w-full overflow-hidden rounded-full bg-line">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-star via-accent to-highlight transition-[width] duration-75"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="font-mono text-[10.5px] tracking-[0.12em] text-muted tabular-nums">
                {String(progress).padStart(3, '0')}%
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
