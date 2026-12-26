import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Lightweight GPU-accelerated scroll progress hairline pinned cleanly beneath the fixed navbar.
 * Uses rAF + transform: scaleX() with zero React re-renders during scroll.
 */
export function ScrollProgressBar() {
  const barRef = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      const el = barRef.current;
      if (!el) return;
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = total > 8 ? Math.min(1, Math.max(0, window.scrollY / total)) : 0;
      el.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [pathname]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-16 z-40 h-[2px] bg-transparent md:top-[76px]"
    >
      <div
        ref={barRef}
        className="h-full origin-left bg-gradient-to-r from-accent via-highlight to-star will-change-transform"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
}
