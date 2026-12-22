import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface BurstRect {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Optical viewfinder corner-bracket lock animation triggered whenever clicking
 * any link or button across the site (matches the Navbar active pill brackets).
 */
export function ClickReticle() {
  const [bursts, setBursts] = useState<BurstRect[]>([]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let seq = 0;

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const interactive = target?.closest('a, button') as HTMLElement | null;
      if (!interactive) return;

      const rect = interactive.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0 || rect.width > 520 || rect.height > 180) return;

      const pad = 4;
      const id = ++seq;
      const entry: BurstRect = {
        id,
        x: rect.left - pad,
        y: rect.top - pad,
        w: rect.width + pad * 2,
        h: rect.height + pad * 2,
      };

      setBursts((prev) => [...prev.slice(-2), entry]);
      window.setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id));
      }, 360);
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90] overflow-hidden">
      <AnimatePresence>
        {bursts.map((b) => (
          <motion.div
            key={b.id}
            initial={{ opacity: 0.95, scale: 1.14 }}
            animate={{ opacity: 0, scale: 0.96 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: 'fixed',
              left: b.x,
              top: b.y,
              width: b.w,
              height: b.h,
              transformOrigin: 'center',
            }}
          >
            <span className="absolute top-0 left-0 h-2.5 w-2.5 border-t-2 border-l-2 border-accent" />
            <span className="absolute top-0 right-0 h-2.5 w-2.5 border-t-2 border-r-2 border-accent" />
            <span className="absolute bottom-0 left-0 h-2.5 w-2.5 border-b-2 border-l-2 border-accent" />
            <span className="absolute right-0 bottom-0 h-2.5 w-2.5 border-r-2 border-b-2 border-accent" />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
