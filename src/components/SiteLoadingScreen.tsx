import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SITE } from '../content/site';
import { useTheme } from '../context/ThemeContext';

const SESSION_KEY = 'hg-intro-shown';
const TOTAL_MS = 520;
const CALIBRATION_WORDS = ['SEE', 'SENSE', 'PREDICT'] as const;
const SHUTTER_COLUMNS = [0, 1, 2, 3, 4] as const;
const ORBIT_SPHERES = 10;

/**
 * 3D perspective depth-faded orbiting sphere carousel (inspired by classic 3D cylinder dot loaders).
 * Smoothly rotates spheres along a horizontal ellipse with foreshortened back-side depth blur & fade.
 */
function OrbitRing3D({ phase }: { phase: number }) {
  const rx = 56;
  const ry = 10;

  return (
    <div
      aria-hidden="true"
      className="relative mx-auto h-11 w-[148px] select-none"
    >
      {Array.from({ length: ORBIT_SPHERES }, (_, i) => {
        const angle = phase + (i / ORBIT_SPHERES) * Math.PI * 2;
        const cosA = Math.cos(angle);
        const sinA = Math.sin(angle); // +1 = front closest, -1 = back furthest
        const depth = (sinA + 1) * 0.5; // 0 (back) -> 1 (front)

        const x = cosA * rx;
        const y = sinA * ry;
        const size = 10 + depth * 12; // 10px far -> 22px near
        // Subtle foreshortening when passing the left/right edges (just like a 3D coin ring)
        const scaleX = 0.58 + 0.42 * Math.abs(sinA);
        const opacity = 0.14 + Math.pow(depth, 1.55) * 0.86;
        const blurPx = (1 - depth) * 1.9;
        const isHeroFront = depth > 0.9;

        return (
          <span
            key={i}
            style={{
              left: '50%',
              top: '50%',
              width: size,
              height: size,
              zIndex: Math.round(depth * 100),
              opacity,
              filter: blurPx > 0.25 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
              transform: `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scaleX(${scaleX.toFixed(2)})`,
              background: isHeroFront
                ? 'var(--accent)'
                : depth > 0.55
                  ? 'var(--text)'
                  : 'var(--muted)',
              boxShadow: isHeroFront ? '0 0 14px var(--accent-soft)' : undefined,
            }}
            className="absolute rounded-full will-change-transform"
          />
        );
      })}
    </div>
  );
}

/**
 * Illustrated Circular Miniature Galaxy + Solar System Loading Screen:
 * - Outer clockwise rotating spiral galaxy image (/images/loader-galaxy.jpg)
 * - Inner counter-clockwise rotating solar system medallion (/images/loader-solar.jpg)
 * - Tiny illustrated rocket orbiting the outer frame track
 * - 3D depth-faded orbiting sphere loader beneath the name
 * - 5-panel staggered vertical curtain exit revealing the hero cleanly
 */
export function SiteLoadingScreen() {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (window.location.pathname === '/life') return false;
    try {
      return window.sessionStorage.getItem(SESSION_KEY) !== '1';
    } catch {
      return true;
    }
  });
  const [progress, setProgress] = useState(1);
  const [orbitPhase, setOrbitPhase] = useState(0);

  const dismiss = () => setVisible(false);

  useEffect(() => {
    if (!visible) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    try {
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // ignore storage errors
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        setVisible(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setProgress(100);
      const t = window.setTimeout(() => setVisible(false), 100);
      return () => {
        window.clearTimeout(t);
        window.removeEventListener('keydown', onKeyDown);
        document.body.style.overflow = prevOverflow;
      };
    }

    let rafId = 0;
    let exitTimer: number | undefined;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / TOTAL_MS);
      const eased = 1 - Math.pow(1 - t, 2.2);
      setProgress(Math.max(1, Math.round(eased * 100)));
      // Smooth continuous rotation for the 3D sphere carousel
      setOrbitPhase((elapsed * 0.0029) % (Math.PI * 2));

      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        exitTimer = window.setTimeout(() => setVisible(false), 40);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (exitTimer) window.clearTimeout(exitTimer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [visible]);

  const wordIdx = progress < 36 ? 0 : progress < 72 ? 1 : 2;
  const activeWord = CALIBRATION_WORDS[wordIdx];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="site-loader"
          role="status"
          aria-live="polite"
          aria-label="Loading Harshit Gaur portfolio"
          onClick={dismiss}
          initial={{ opacity: 1 }}
          exit={{ opacity: 1 }}
          transition={{ duration: 0.36 }}
          className="fixed inset-0 z-[90] flex min-h-[100svh] cursor-pointer items-center justify-center overflow-hidden select-none"
        >
          {/* 5 staggered vertical architectural curtain panels */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid grid-cols-5">
            {SHUTTER_COLUMNS.map((col) => (
              <motion.div
                key={col}
                initial={{ y: '0%' }}
                exit={{ y: '-102%' }}
                transition={{
                  duration: 0.32,
                  delay: col * 0.018,
                  ease: [0.76, 0, 0.24, 1],
                }}
                className="relative h-full w-full border-r border-line/40 bg-bg last:border-r-0"
              >
                <div className="blueprint-grid absolute inset-0 opacity-24" />
                {col === 2 && (
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(ellipse 150% 60% at 50% 45%, var(--star-soft), transparent 72%)',
                    }}
                  />
                )}
              </motion.div>
            ))}
          </div>

          {/* Corner optical brackets + coordinates */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0.85 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="pointer-events-none fixed inset-5 z-20 sm:inset-8"
          >
            <span className="absolute top-0 left-0 h-5 w-5 border-t border-l border-accent/70" />
            <span className="absolute top-0 right-0 h-5 w-5 border-t border-r border-accent/70" />
            <span className="absolute bottom-0 left-0 h-5 w-5 border-b border-l border-accent/70" />
            <span className="absolute right-0 bottom-0 h-5 w-5 border-r border-b border-accent/70" />

            <div className="flex items-center justify-between px-7 pt-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted sm:text-[10px]">
              <span>27.89° N · 78.08° E</span>
              <span className="hidden sm:inline">Aligarh · IST</span>
            </div>
          </motion.div>

          {/* Centerpiece: Illustrated Circular Miniature Galaxy + Solar System Diorama */}
          <motion.div
            initial={{ opacity: 1, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, y: -26, scale: 0.92 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-20 flex flex-col items-center px-6 text-center"
          >
            <div className="relative flex h-[218px] w-[218px] items-center justify-center sm:h-[264px] sm:w-[264px]">
              {/* Crisp circular outer orbit frame ring (echoes the reference globe badge) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2.5 rounded-full border border-dashed border-accent/45"
              />

              {/* Tiny illustrated rocket flying around the outer orbital ring */}
              <div
                aria-hidden="true"
                className="loader-rocket-orbit pointer-events-none absolute -inset-3"
              >
                <svg
                  viewBox="0 0 28 28"
                  className="absolute -top-2.5 left-1/2 h-6 w-6 -translate-x-1/2 rotate-90 drop-shadow-[0_2px_6px_rgba(232,134,74,0.45)]"
                  fill="none"
                >
                  <path
                    d="M14 3 C17.5 7 18.5 12 18.5 17 L14 19.5 L9.5 17 C9.5 12 10.5 7 14 3 Z"
                    fill="#FAF4ED"
                    stroke="#E8864A"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                  <circle cx="14" cy="11.5" r="2" fill="#3FB8C0" />
                  <path d="M9.5 14 L6.5 18 L9.8 17.2" fill="#E8864A" />
                  <path d="M18.5 14 L21.5 18 L18.2 17.2" fill="#E8864A" />
                  <path d="M12.2 19.2 L14 24.5 L15.8 19.2" fill="#F2B66D" />
                </svg>
              </div>

              {/* Clipped theme-matched circular medallion housing both counter-rotating illustrated images */}
              <div
                className={`relative h-full w-full overflow-hidden rounded-full border-2 ${
                  isLight ? 'border-accent/65 bg-[#F4EDE4]' : 'border-star/75 bg-[#07191A]'
                }`}
                style={{
                  boxShadow: isLight
                    ? '0 22px 48px -20px rgba(42, 26, 18, 0.28), 0 0 0 5px var(--surface), 0 0 0 6px var(--accent-border)'
                    : '0 22px 54px -18px rgba(7, 25, 26, 0.52), 0 0 0 5px var(--surface), 0 0 0 6px var(--accent-border)',
                }}
              >
                {/* Layer 1: Outer illustrated spiral galaxy rotating clockwise */}
                <img
                  src={isLight ? '/images/loader-galaxy-light.jpg' : '/images/loader-galaxy.jpg'}
                  alt=""
                  aria-hidden="true"
                  loading="eager"
                  fetchPriority="high"
                  decoding="sync"
                  className={`loader-galaxy-spin absolute inset-0 h-full w-full scale-[1.16] object-cover ${
                    isLight ? 'opacity-82' : 'opacity-92'
                  }`}
                />

                {/* Layer 2: Inner illustrated miniature solar system counter-rotating */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-[8%] overflow-hidden rounded-full ${
                    isLight ? 'mix-blend-multiply' : 'mix-blend-screen'
                  }`}
                  style={{
                    maskImage:
                      'radial-gradient(circle, #000 58%, rgba(0,0,0,0.9) 70%, rgba(0,0,0,0) 82%)',
                    WebkitMaskImage:
                      'radial-gradient(circle, #000 58%, rgba(0,0,0,0.9) 70%, rgba(0,0,0,0) 82%)',
                  }}
                >
                  <img
                    src={isLight ? '/images/loader-solar-light.jpg' : '/images/loader-solar.jpg'}
                    alt=""
                    loading="eager"
                    fetchPriority="high"
                    decoding="sync"
                    className="loader-solar-spin h-full w-full scale-[1.14] object-cover"
                  />
                </div>

                {/* Subtle spherical glass rim sheen so medallion feels crisp & dimensional */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full"
                  style={{
                    boxShadow: isLight
                      ? 'inset 0 10px 24px rgba(255, 252, 248, 0.55), inset 0 -10px 22px rgba(42, 26, 18, 0.08)'
                      : 'inset 0 10px 26px rgba(250, 244, 237, 0.14), inset 0 -14px 28px rgba(7, 25, 26, 0.55)',
                  }}
                />
              </div>
            </div>

            {/* Name & rotating calibration verb */}
            <p className="mt-6 font-display text-3xl font-bold tracking-tight text-ink sm:text-[2.6rem]">
              {SITE.name}
            </p>

            <div className="mt-1.5 flex h-6 items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted sm:text-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-accent motion-safe:animate-pulse" aria-hidden="true" />
              <span className="text-ink/70">Systems that</span>
              <span className="relative inline-flex w-[76px] justify-start overflow-hidden font-semibold text-accent">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={activeWord}
                    initial={{ y: 8, opacity: 0.25 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -8, opacity: 0 }}
                    transition={{ duration: 0.1, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {activeWord}
                  </motion.span>
                </AnimatePresence>
              </span>
            </div>

            {/* 3D depth-faded orbiting sphere loader beneath the name */}
            <div className="mt-5">
              <OrbitRing3D phase={orbitPhase} />
            </div>
          </motion.div>

          {/* Bottom metadata + monumental tabular percentage */}
          <motion.div
            initial={{ opacity: 0.85, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 18 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none fixed inset-x-10 bottom-9 z-20 flex items-end justify-between sm:inset-x-14 sm:bottom-12"
          >
            <div className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted sm:text-[10px]">
              <p className="text-ink/80">Portfolio · 2026</p>
              <p className="mt-0.5">Tap or press Esc to skip</p>
            </div>

            <div className="flex items-baseline gap-1 font-display leading-none tabular-nums">
              <span className="text-5xl font-bold tracking-tighter text-ink sm:text-7xl">
                {String(progress).padStart(3, '0')}
              </span>
              <span className="font-mono text-xs font-semibold text-accent sm:text-sm">%</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
