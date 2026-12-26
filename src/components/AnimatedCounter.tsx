import { useEffect, useRef, useState } from 'react';

interface AnimatedCounterProps {
  value: number;
  pad?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  durationMs?: number;
}

export function AnimatedCounter({
  value,
  pad = 2,
  decimals = 0,
  prefix = '',
  suffix = '',
  durationMs = 950,
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState<number>(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return value;
    }
    return 0;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value);
      return;
    }

    let started = false;
    let rafId = 0;

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !started) {
          started = true;
          const start = performance.now();

          const step = (now: number) => {
            const progress = Math.min(1, (now - start) / durationMs);
            // Smooth quintic-cubic blend for a silky landing at the target number
            const eased = 1 - Math.pow(1 - progress, 3.2);
            const current = eased * value;
            setDisplay(decimals > 0 ? current : Math.round(current));
            if (progress < 1) {
              rafId = requestAnimationFrame(step);
            } else {
              setDisplay(value);
            }
          };
          rafId = requestAnimationFrame(step);
          obs.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
    );

    obs.observe(el);
    return () => {
      obs.disconnect();
      cancelAnimationFrame(rafId);
    };
  }, [value, decimals, durationMs]);

  const raw = decimals > 0 ? display.toFixed(decimals) : String(Math.round(display));
  const formatted = decimals === 0 && pad > 0 ? raw.padStart(pad, '0') : raw;

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
