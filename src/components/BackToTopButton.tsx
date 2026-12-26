import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';

/**
 * Floating accessible back-to-top button.
 * On mobile (<640px), shows only when scrolling upward past 600px so it never obscures cards while reading down.
 * Hidden on /life and /music so it never collides with game controls or the floating vinyl player.
 */
export function BackToTopButton() {
  const { pathname } = useLocation();
  const [visible, setVisible] = useState(false);
  const lastYRef = useRef(0);

  const suppressed = pathname === '/life' || pathname === '/music';

  useEffect(() => {
    if (suppressed) {
      setVisible(false);
      return;
    }

    lastYRef.current = window.scrollY;

    const onScroll = () => {
      const y = window.scrollY;
      const isDesktop = window.innerWidth >= 640;
      const scrollingUp = y < lastYRef.current - 4;
      lastYRef.current = y;

      if (y < 520) {
        setVisible(false);
      } else if (isDesktop) {
        setVisible(true);
      } else if (scrollingUp) {
        setVisible(true);
      } else {
        setVisible(false);
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [suppressed, pathname]);

  const scrollToTop = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <AnimatePresence>
      {visible && !suppressed && (
        <motion.button
          type="button"
          onClick={scrollToTop}
          aria-label="Back to top"
          title="Back to top"
          initial={{ opacity: 0, y: 12, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.9 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          style={{
            boxShadow: 'var(--shadow-card)',
            bottom: 'calc(1rem + env(safe-area-inset-bottom))',
          }}
          className="fixed right-4 z-30 inline-flex h-10 w-10 items-center justify-center rounded-full border border-line-strong bg-surface/95 text-ink backdrop-blur-md transition-colors hover:border-accent hover:bg-accent hover:text-accent-ink sm:right-6 sm:h-11 sm:w-11"
        >
          <ArrowUp className="h-4 w-4" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
