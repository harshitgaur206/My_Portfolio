import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SITE } from '../content/site';

const SESSION_KEY = 'hg-intro-shown';
const TOTAL_MS = 1850;
const RING_RADIUS = 38;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function SiteLoadingScreen() {
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    // Skip when landing directly on /life (it has its own unlocking astrolabe loader)
    if (window.location.pathname === '/life') return false;
    try {
      return window.sessionStorage.getItem(SESSION_KEY) !== '1';
    } catch {
      return true;
    }
  });
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!visible) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    try {
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // ignore storage errors
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setProgress(100);
      const t = window.setTimeout(() => setVisible(false), 140);
      return () => {
        window.clearTimeout(t);
        document.body.style.overflow = prevOverflow;
      };
    }

    let rafId = 0;
    let exitTimer: number | undefined;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / TOTAL_MS);
      const eased = 1 - Math.pow(1 - t, 2.4);
      setProgress(Math.round(eased * 100));

      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        exitTimer = window.setTimeout(() => setVisible(false), 180);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (exitTimer) window.clearTimeout(exitTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [visible]);

  const dashOffset = RING_CIRCUMFERENCE * (1 - progress / 100);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="site-loader"
          role="status"
          aria-live="polite"
          aria-label="Loading Harshit Gaur portfolio"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -18 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[90] flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-bg px-6 text-center"
        >
          {/* Subtle dot grid & soft corner glow */}
          <div aria-hidden="true" className="blueprint-grid pointer-events-none absolute inset-0 opacity-40" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                'radial-gradient(circle at 50% 46%, var(--accent-soft), transparent 46%)',
            }}
          />

          <div className="relative z-10 flex flex-col items-center">
            {/* Circular HG monogram with animated progress ring */}
            <motion.div
              initial={{ opacity: 0, scale: 0.86 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex h-24 w-24 items-center justify-center"
            >
              <svg viewBox="0 0 92 92" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
                <circle
                  cx="46"
                  cy="46"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="var(--border)"
                  strokeWidth="1.6"
                />
                <circle
                  cx="46"
                  cy="46"
                  r={RING_RADIUS}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={dashOffset}
                />
              </svg>

              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-line-strong bg-surface font-display text-lg font-bold tracking-tight text-ink shadow-[var(--shadow-card)]">
                {SITE.monogram}
              </span>
            </motion.div>

            {/* Name */}
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl"
            >
              {SITE.name}
            </motion.h1>

            {/* Tagline */}
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.18 }}
              className="mt-2 max-w-[290px] font-mono text-[10px] uppercase leading-relaxed tracking-[0.11em] text-muted sm:max-w-none sm:text-xs sm:tracking-[0.12em]"
            >
              {SITE.positioning}
            </motion.p>

            {/* Thin progress bar + percentage */}
            <div className="mt-7 flex w-48 flex-col items-center gap-2 sm:w-56">
              <div className="h-[2px] w-full overflow-hidden rounded-full bg-line">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-star via-accent to-highlight transition-[width] duration-75"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="font-mono text-[10px] tracking-[0.14em] text-muted tabular-nums">
                {String(progress).padStart(3, '0')}%
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
