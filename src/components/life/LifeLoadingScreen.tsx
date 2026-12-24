import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface LifeLoadingScreenProps {
  /** Called once the loader finishes or is skipped. */
  onComplete: () => void;
}

const TARGET_HEADING = 'Life apart from work';
const GLITCH_CHARS = '01/#+*◇✦∆Ω∑§';
const ACCENT_START = 5; // index where "apart from work" begins

const STATUS_LINES = [
  'Plotting 8 planets & live stars…',
  'Spinning up the globe…',
  'Tuning the Ladakh road…',
  'Queuing late-night vinyl…',
] as const;

const AMBIENT_STARS = [
  { left: '8%', top: '16%', size: 2.5, delay: 0.1, dur: 2.4, cross: false, accent: false },
  { left: '20%', top: '78%', size: 2, delay: 0.4, dur: 2.8, cross: false, accent: true },
  { left: '14%', top: '46%', size: 13, delay: 0.2, dur: 3.1, cross: true, accent: true },
  { left: '32%', top: '12%', size: 2, delay: 0.5, dur: 2.5, cross: false, accent: false },
  { left: '44%', top: '86%', size: 2.5, delay: 0.3, dur: 2.9, cross: false, accent: false },
  { left: '68%', top: '14%', size: 12, delay: 0.15, dur: 3.2, cross: true, accent: false },
  { left: '80%', top: '26%', size: 2, delay: 0.6, dur: 2.3, cross: false, accent: true },
  { left: '90%', top: '62%', size: 2.5, delay: 0.25, dur: 2.7, cross: false, accent: false },
  { left: '83%', top: '82%', size: 11, delay: 0.45, dur: 3.0, cross: true, accent: true },
  { left: '58%', top: '76%', size: 1.8, delay: 0.7, dur: 2.6, cross: false, accent: false },
  { left: '28%', top: '66%', size: 1.8, delay: 0.35, dur: 2.2, cross: false, accent: false },
  { left: '92%', top: '18%', size: 2, delay: 0.55, dur: 2.8, cross: false, accent: false },
] as const;

const TOTAL_MS = 2600;
const RING_RADIUS = 88;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const TICK_ANGLES = Array.from({ length: 24 }, (_, i) => i * 15);

function scrambleText(target: string, revealRatio: number, tickSeed: number): string {
  const revealed = Math.floor(revealRatio * target.length);
  let out = '';
  for (let i = 0; i < target.length; i++) {
    const ch = target[i];
    if (ch === ' ') {
      out += ' ';
      continue;
    }
    if (i < revealed) {
      out += ch;
    } else {
      const idx = Math.abs((i * 7 + tickSeed * 3) % GLITCH_CHARS.length);
      out += GLITCH_CHARS[idx];
    }
  }
  return out;
}

export function LifeLoadingScreen({ onComplete }: LifeLoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [statusIdx, setStatusIdx] = useState(0);
  const [displayText, setDisplayText] = useState<string>(TARGET_HEADING);
  const [glitching, setGlitching] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setProgress(100);
      setDisplayText(TARGET_HEADING);
      const t = window.setTimeout(() => setVisible(false), 180);
      return () => {
        window.clearTimeout(t);
        document.body.style.overflow = prevOverflow;
      };
    }

    let rafId = 0;
    let exitTimer: number | undefined;
    let pulseTimer: number | undefined;
    let lastScrambleBucket = -1;
    let triggeredMidGlitch = false;
    const start = performance.now();

    // Initial crisp slice glitch right on entry
    setGlitching(true);
    pulseTimer = window.setTimeout(() => setGlitching(false), 620);

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / TOTAL_MS);
      const eased = 1 - Math.pow(1 - t, 2.35);
      const pct = Math.round(eased * 100);
      setProgress(pct);
      setStatusIdx(Math.min(STATUS_LINES.length - 1, Math.floor(t * STATUS_LINES.length)));

      // Smooth scramble-decode heading over the first 60% of the intro
      if (t < 0.62) {
        const bucket = Math.floor((now - start) / 48);
        if (bucket !== lastScrambleBucket) {
          lastScrambleBucket = bucket;
          const revealRatio = Math.min(1, t / 0.56);
          setDisplayText(scrambleText(TARGET_HEADING, revealRatio, bucket));
        }
      } else {
        setDisplayText(TARGET_HEADING);
      }

      // Secondary crisp chromatic glitch pulse right before exit lock-in
      if (t >= 0.78 && !triggeredMidGlitch) {
        triggeredMidGlitch = true;
        setGlitching(true);
        pulseTimer = window.setTimeout(() => setGlitching(false), 580);
      }

      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setDisplayText(TARGET_HEADING);
        exitTimer = window.setTimeout(() => setVisible(false), 200);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (exitTimer) window.clearTimeout(exitTimer);
      if (pulseTimer) window.clearTimeout(pulseTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const handleSkip = () => {
    setDisplayText(TARGET_HEADING);
    setProgress(100);
    setVisible(false);
  };

  const progressAngleRad = ((progress / 100) * 360 - 90) * (Math.PI / 180);
  const progressHeadX = 110 + RING_RADIUS * Math.cos(progressAngleRad);
  const progressHeadY = 110 + RING_RADIUS * Math.sin(progressAngleRad);
  const dashOffset = RING_CIRCUMFERENCE * (1 - progress / 100);

  const leadPart = displayText.slice(0, ACCENT_START);
  const accentPart = displayText.slice(ACCENT_START);

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {visible && (
        <motion.div
          key="life-loader"
          role="status"
          aria-live="polite"
          aria-label="Loading Life apart from work"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[80] flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-bg px-5 text-center"
        >
          {/* Ambient radial aura */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                'radial-gradient(circle at 50% 42%, var(--star-soft) 0%, transparent 46%), radial-gradient(circle at 50% 50%, var(--accent-soft) 0%, transparent 58%)',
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
                animate={{ opacity: [0.16, 0.88, 0.16], scale: [0.75, 1.18, 0.75] }}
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
            className="absolute top-5 right-5 z-10 inline-flex items-center rounded-full border border-line-strong bg-surface/80 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted backdrop-blur-sm transition hover:border-accent hover:text-accent sm:top-7 sm:right-7"
          >
            Skip
          </button>

          {/* Centerpiece: Animated Multi-Axis Gyroscopic Orrery */}
          <div className="relative z-10 flex flex-col items-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.82 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex h-52 w-52 items-center justify-center sm:h-60 sm:w-60"
            >
              {/* Expanding gravity/radar ripple rings */}
              {[0, 0.9].map((delay) => (
                <motion.span
                  key={delay}
                  aria-hidden="true"
                  initial={{ scale: 0.38, opacity: 0.55 }}
                  animate={{ scale: 1.08, opacity: 0 }}
                  transition={{ duration: 2.1, delay, repeat: Infinity, ease: 'easeOut' }}
                  className="pointer-events-none absolute inset-0 rounded-full border border-accent/45"
                />
              ))}

              {/* Main precision SVG orrery */}
              <svg viewBox="0 0 220 220" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
                {/* Outer rotating degree reticle with 24 compass ticks */}
                <motion.g
                  style={{ originX: '110px', originY: '110px' }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
                >
                  <circle
                    cx="110"
                    cy="110"
                    r="102"
                    fill="none"
                    stroke="var(--border-strong)"
                    strokeWidth="0.9"
                    strokeDasharray="2 7"
                  />
                  {TICK_ANGLES.map((deg) => {
                    const isMajor = deg % 90 === 0;
                    return (
                      <line
                        key={deg}
                        x1="110"
                        y1={isMajor ? '4' : '9'}
                        x2="110"
                        y2={isMajor ? '14' : '13'}
                        stroke={isMajor ? 'var(--accent)' : 'var(--border-strong)'}
                        strokeWidth={isMajor ? '1.6' : '0.9'}
                        transform={`rotate(${deg} 110 110)`}
                      />
                    );
                  })}
                </motion.g>

                {/* Progress arc track + active fill + orbiting head dot */}
                <circle
                  cx="110"
                  cy="110"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="var(--border)"
                  strokeWidth="1.2"
                />
                <circle
                  cx="110"
                  cy="110"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={dashOffset}
                  transform="rotate(-90 110 110)"
                />
                {progress > 1 && (
                  <g>
                    <circle cx={progressHeadX} cy={progressHeadY} r="6.5" fill="var(--accent-soft)" />
                    <circle cx={progressHeadX} cy={progressHeadY} r="3.4" fill="var(--accent)" />
                  </g>
                )}

                {/* Orbit Plane 1 (-28°): Fast orange comet with curved trail */}
                <g transform="rotate(-28 110 110)">
                  <ellipse
                    cx="110"
                    cy="110"
                    rx="72"
                    ry="29"
                    fill="none"
                    stroke="var(--accent-border)"
                    strokeWidth="1.15"
                    strokeDasharray="1 5"
                  />
                  <motion.ellipse
                    cx="110"
                    cy="110"
                    rx="72"
                    ry="29"
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeDasharray="36 300"
                    animate={{ strokeDashoffset: [0, -336] }}
                    transition={{ duration: 2.3, repeat: Infinity, ease: 'linear' }}
                  />
                </g>

                {/* Orbit Plane 2 (+32°): Reverse teal-star comet + Saturn planet */}
                <g transform="rotate(32 110 110)">
                  <ellipse
                    cx="110"
                    cy="110"
                    rx="66"
                    ry="25"
                    fill="none"
                    stroke="var(--star-border)"
                    strokeWidth="1.1"
                  />
                  <motion.ellipse
                    cx="110"
                    cy="110"
                    rx="66"
                    ry="25"
                    fill="none"
                    stroke="var(--star)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray="28 280"
                    animate={{ strokeDashoffset: [0, 308] }}
                    transition={{ duration: 2.8, repeat: Infinity, ease: 'linear' }}
                  />
                </g>

                {/* Orbit Plane 3 (+82°): Steep vertical golden-highlight orbit */}
                <g transform="rotate(82 110 110)">
                  <ellipse
                    cx="110"
                    cy="110"
                    rx="58"
                    ry="20"
                    fill="none"
                    stroke="var(--border-strong)"
                    strokeWidth="0.95"
                    strokeDasharray="3 5"
                  />
                  <motion.ellipse
                    cx="110"
                    cy="110"
                    rx="58"
                    ry="20"
                    fill="none"
                    stroke="var(--highlight)"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeDasharray="18 242"
                    animate={{ strokeDashoffset: [0, -260] }}
                    transition={{ duration: 1.9, repeat: Infinity, ease: 'linear' }}
                  />
                </g>

                {/* Orbiting mini ringed Saturn */}
                <motion.g
                  style={{ originX: '110px', originY: '110px' }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 4.8, repeat: Infinity, ease: 'linear' }}
                >
                  <g transform="translate(110 42) rotate(-18)">
                    <ellipse cx="0" cy="0" rx="8.5" ry="2.7" fill="none" stroke="var(--accent)" strokeWidth="1.15" />
                    <circle cx="0" cy="0" r="4" fill="var(--highlight)" stroke="var(--bg)" strokeWidth="0.8" />
                  </g>
                </motion.g>

                {/* Counter-orbiting crisp ink/star moon */}
                <motion.g
                  style={{ originX: '110px', originY: '110px' }}
                  animate={{ rotate: -360 }}
                  transition={{ duration: 3.4, repeat: Infinity, ease: 'linear' }}
                >
                  <circle cx="110" cy="158" r="3.2" fill="var(--star)" />
                  <circle cx="152" cy="110" r="2.2" fill="var(--ink)" opacity="0.85" />
                </motion.g>
              </svg>

              {/* Faceted spinning star core */}
              <motion.div
                animate={{ scale: [0.92, 1.08, 0.92], rotate: [0, 90, 180] }}
                transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
                className="relative flex h-12 w-12 items-center justify-center rounded-full border border-accent-border/80 bg-surface/90 shadow-[var(--shadow-card)] backdrop-blur-sm"
              >
                <svg viewBox="0 0 32 32" className="h-6 w-6" aria-hidden="true">
                  <path
                    d="M16 2 L18.8 13.2 L30 16 L18.8 18.8 L16 30 L13.2 18.8 L2 16 L13.2 13.2 Z"
                    fill="var(--accent)"
                  />
                  <circle cx="16" cy="16" r="2.2" fill="var(--highlight)" />
                </svg>
              </motion.div>
            </motion.div>

            {/* Eyebrow badge */}
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08 }}
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface/85 px-3.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.12em] text-star backdrop-blur-sm"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-accent motion-safe:animate-ping" />
              <span>00 · Entering Orbit</span>
            </motion.p>

            {/* Glitch-decoded Headline: "Life apart from work" */}
            <div className="glitch-stage mt-4 items-center" data-glitching={glitching ? 'true' : 'false'}>
              <h1 className="glitch-core font-display text-[2.15rem] font-bold leading-[1.06] tracking-tight text-ink sm:text-5xl md:text-[3.5rem]">
                {leadPart}
                <span className="text-accent">{accentPart}</span>
              </h1>

              {/* Chromatic split glitch layers */}
              <span
                aria-hidden="true"
                className="glitch-slice glitch-slice-accent font-display text-[2.15rem] font-bold leading-[1.06] tracking-tight sm:text-5xl md:text-[3.5rem]"
              >
                {displayText}
              </span>
              <span
                aria-hidden="true"
                className="glitch-slice glitch-slice-star font-display text-[2.15rem] font-bold leading-[1.06] tracking-tight sm:text-5xl md:text-[3.5rem]"
              >
                {displayText}
              </span>

              {/* Horizontal optical glitch scanbar */}
              {glitching && <span aria-hidden="true" className="glitch-scanbar" />}
            </div>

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

            {/* Thin progress bar + tabular percentage */}
            <div className="mt-5 flex w-full max-w-[260px] flex-col items-center gap-2 sm:max-w-[300px]">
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
