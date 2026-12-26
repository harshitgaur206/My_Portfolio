import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Interactive3DOrb } from '../Interactive3DOrb';
import { SubtleGlyphMatrix } from '../SubtleGlyphMatrix';

interface LifeLoadingScreenProps {
  /** Called once the loader finishes or is skipped. */
  onComplete: () => void;
}

const TARGET_HEADING = 'Life apart from work';
const GLITCH_CHARS = '·:=-+';
const ACCENT_START = 5; // index where "apart from work" begins

const STATUS_LINES = [
  'Plotting planets & live stars…',
  'Spinning up the globe…',
  'Tuning the Ladakh road…',
  'Queuing late-night vinyl…',
] as const;

const TOTAL_MS = 4200;

/** Gentle reveal where words lock in quickly with minimal dot/dash shimmer so text stays readable. */
function scrambleText(target: string, revealRatio: number, tickSeed: number): string {
  const revealed = Math.floor(revealRatio * target.length);
  let out = '';
  for (let i = 0; i < target.length; i++) {
    const ch = target[i];
    if (ch === ' ') {
      out += ' ';
      continue;
    }
    if (i < revealed || (i + tickSeed) % 3 === 0) {
      out += ch;
    } else {
      out += GLITCH_CHARS[(i + tickSeed) % GLITCH_CHARS.length];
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
    let triggeredPulse1 = false;
    let triggeredPulse2 = false;
    const start = performance.now();

    const triggerSoftGlitch = (durationMs = 320) => {
      setGlitching(true);
      if (pulseTimer) window.clearTimeout(pulseTimer);
      pulseTimer = window.setTimeout(() => setGlitching(false), durationMs);
    };

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / TOTAL_MS);
      const eased = 1 - Math.pow(1 - t, 2.1);
      const pct = Math.round(eased * 100);
      setProgress(pct);
      setStatusIdx(Math.min(STATUS_LINES.length - 1, Math.floor(t * STATUS_LINES.length)));

      // Crisp, quick shimmer-decode over the first 28% (~1.2s) — fully readable for the remaining ~3s
      if (t < 0.28) {
        const bucket = Math.floor((now - start) / 70);
        if (bucket !== lastScrambleBucket) {
          lastScrambleBucket = bucket;
          const revealRatio = Math.min(1, 0.35 + (t / 0.28) * 0.65);
          setDisplayText(scrambleText(TARGET_HEADING, revealRatio, bucket));
        }
      } else {
        setDisplayText(TARGET_HEADING);
      }

      // Two brief, tasteful micro-glitch slices once the text is locked & easy to read
      if (t >= 0.34 && !triggeredPulse1) {
        triggeredPulse1 = true;
        triggerSoftGlitch(320);
      }
      if (t >= 0.72 && !triggeredPulse2) {
        triggeredPulse2 = true;
        triggerSoftGlitch(320);
      }

      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setDisplayText(TARGET_HEADING);
        exitTimer = window.setTimeout(() => setVisible(false), 260);
      }
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setVisible(false);
      }
    };
    window.addEventListener('keydown', onKey);

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('keydown', onKey);
      window.cancelAnimationFrame(rafId);
      if (exitTimer) window.clearTimeout(exitTimer);
      if (pulseTimer) window.clearTimeout(pulseTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const leadPart = displayText.slice(0, ACCENT_START);
  const accentPart = displayText.slice(ACCENT_START);
  const lockPhase: 'locked' | 'clicking' | 'unlocked' =
    progress >= 62 ? 'unlocked' : progress >= 42 ? 'clicking' : 'locked';
  const isUnlocked = lockPhase === 'unlocked';

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {visible && (
        <motion.div
          key="life-loader"
          role="status"
          aria-live="polite"
          aria-label="Loading Life apart from work. Click or press Escape to skip."
          onClick={() => setVisible(false)}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[80] flex min-h-[100svh] cursor-pointer flex-col items-center justify-center overflow-hidden bg-bg px-5 text-center"
        >
          {/* Ambient drifting multilingual glyph matrix (matches About astrolabe scene) */}
          <SubtleGlyphMatrix />

          {/* Soft vignette so centerpiece pops cleanly */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                'radial-gradient(circle at 50% 44%, var(--star-soft) 0%, transparent 45%), radial-gradient(circle at 50% 50%, transparent 35%, var(--bg) 92%)',
            }}
          />

          {/* Centerpiece: Exact 3D celestial astrolabe orb from About page */}
          <div className="relative z-10 flex flex-col items-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex w-[225px] items-center justify-center sm:w-[320px] md:w-[350px]"
            >
              <Interactive3DOrb ambientOnly className="w-full" />

              {/* Center animated unlocking padlock sigil */}
              <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
                {/* Expanding unlock shockwave ring */}
                <AnimatePresence>
                  {isUnlocked && (
                    <motion.span
                      key="unlock-burst"
                      aria-hidden="true"
                      initial={{ scale: 0.85, opacity: 0.8 }}
                      animate={{ scale: 2.35, opacity: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute h-16 w-16 rounded-full border-2 border-accent"
                    />
                  )}
                </AnimatePresence>

                <motion.div
                  animate={
                    isUnlocked
                      ? { scale: [1, 1.14, 1.04] }
                      : lockPhase === 'clicking'
                        ? { scale: [1, 0.94, 1.02] }
                        : { scale: 1 }
                  }
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  className="relative flex h-16 w-16 items-center justify-center sm:h-[72px] sm:w-[72px]"
                >
                  {/* Delicate rotating segmented targeting ring */}
                  <svg
                    viewBox="0 0 64 64"
                    aria-hidden="true"
                    className={`absolute inset-0 h-full w-full ${
                      isUnlocked
                        ? 'motion-safe:animate-[spin_6s_linear_infinite]'
                        : 'motion-safe:animate-[spin_14s_linear_infinite]'
                    }`}
                  >
                    <circle
                      cx="32"
                      cy="32"
                      r="29"
                      fill="none"
                      stroke="var(--accent)"
                      strokeOpacity={isUnlocked ? '0.95' : lockPhase === 'clicking' ? '0.75' : '0.45'}
                      strokeWidth={isUnlocked ? '1.6' : '1.2'}
                      strokeDasharray={isUnlocked ? '14 5 4 5' : '10 6 3 6'}
                      strokeLinecap="round"
                    />
                  </svg>

                  {/* Soft translucent glass core disc */}
                  <span
                    style={{
                      backgroundColor: 'var(--surface-header)',
                      boxShadow: isUnlocked
                        ? '0 0 28px var(--accent-soft), 0 0 0 1px var(--accent-border)'
                        : '0 0 16px rgba(0,0,0,0.12)',
                    }}
                    className="relative flex h-12 w-12 items-center justify-center rounded-full border border-accent-border/80 backdrop-blur-md transition-colors duration-300 sm:h-14 sm:w-14"
                  >
                    {/* Animated padlock SVG: closes -> clicks down -> lifts & swings open */}
                    <svg viewBox="0 0 24 24" className="h-5 w-5 overflow-visible sm:h-6 sm:w-6" fill="none" aria-hidden="true">
                      <motion.path
                        d="M8 10.5V7a4 4 0 0 1 8 0v3.5"
                        stroke="var(--accent)"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        initial={false}
                        animate={
                          isUnlocked
                            ? { y: -3.6, x: 1.4, rotate: 28 }
                            : lockPhase === 'clicking'
                              ? { y: 0.9, x: 0, rotate: 0 }
                              : { y: 0, x: 0, rotate: 0 }
                        }
                        style={{ originX: '16px', originY: '10.5px' }}
                        transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                      />
                      <rect
                        x="5.5"
                        y="10.2"
                        width="13"
                        height="10"
                        rx="3"
                        fill="var(--surface)"
                        stroke={isUnlocked ? 'var(--accent)' : 'var(--text)'}
                        strokeOpacity={isUnlocked ? '1' : '0.9'}
                        strokeWidth="1.45"
                        className="transition-colors duration-300"
                      />
                      <motion.circle
                        cx="12"
                        cy="14.4"
                        r="1.45"
                        animate={{
                          fill: isUnlocked ? 'var(--accent)' : 'var(--star)',
                          scale: isUnlocked ? [1, 1.35, 1.1] : 1,
                        }}
                        transition={{ duration: 0.3 }}
                      />
                      <path
                        d="M12 15.8v1.8"
                        stroke={isUnlocked ? 'var(--accent)' : 'var(--star)'}
                        strokeWidth="1.45"
                        strokeLinecap="round"
                        className="transition-colors duration-300"
                      />
                    </svg>
                  </span>
                </motion.div>
              </div>
            </motion.div>

            {/* Eyebrow badge */}
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08 }}
              className="-mt-1 inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface/85 px-3.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.12em] text-star backdrop-blur-sm"
            >
              <span
                className={`h-1.5 w-1.5 rounded-full motion-safe:animate-ping ${
                  isUnlocked ? 'bg-accent' : 'bg-star'
                }`}
              />
              <span>{isUnlocked ? '00 · Unlocked' : '00 · Entering Orbit'}</span>
            </motion.p>

            {/* Crisp, readable Headline with subtle micro-glitch offset pulses */}
            <div className="relative mt-4 flex items-center justify-center px-2">
              <h1 className="relative z-10 font-display text-[1.9rem] font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl md:text-[3.5rem]">
                {leadPart}
                <span className="text-accent">{accentPart}</span>
              </h1>

              {/* Subtle horizontal chromatic ghosts — never obscure readability */}
              <motion.span
                aria-hidden="true"
                initial={false}
                animate={
                  glitching
                    ? { opacity: [0, 0.38, 0.12, 0.32, 0], x: [0, -3, 2, -1.5, 0] }
                    : { opacity: 0, x: 0 }
                }
                transition={{ duration: 0.32, ease: 'easeInOut' }}
                className="pointer-events-none absolute inset-0 font-display text-[1.9rem] font-bold leading-[1.08] tracking-tight text-star select-none sm:text-5xl md:text-[3.5rem]"
                style={{ clipPath: 'inset(18% 0 46% 0)' }}
              >
                {TARGET_HEADING}
              </motion.span>
              <motion.span
                aria-hidden="true"
                initial={false}
                animate={
                  glitching
                    ? { opacity: [0, 0.34, 0.1, 0.28, 0], x: [0, 3, -2, 1.5, 0] }
                    : { opacity: 0, x: 0 }
                }
                transition={{ duration: 0.32, ease: 'easeInOut' }}
                className="pointer-events-none absolute inset-0 font-display text-[1.9rem] font-bold leading-[1.08] tracking-tight text-accent select-none sm:text-5xl md:text-[3.5rem]"
                style={{ clipPath: 'inset(54% 0 14% 0)' }}
              >
                {TARGET_HEADING}
              </motion.span>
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
              <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted/70">
                Tap anywhere to skip
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
