import { useEffect, useRef, useState } from 'react';

interface ToolMarqueeProps {
  tools: readonly string[];
}

/**
 * Infinite mono tool marquee that smoothly decelerates and reverses direction on hover
 * from its exact current scroll offset (no jump or snap).
 */
export function ToolMarquee({ tools }: ToolMarqueeProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const firstSetRef = useRef<HTMLDivElement>(null);
  const hoveredRef = useRef(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    hoveredRef.current = hovered;
  }, [hovered]);

  useEffect(() => {
    const track = trackRef.current;
    const firstSet = firstSetRef.current;
    if (!track || !firstSet) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      track.style.transform = 'none';
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();
    let offset = 0;
    let velocity = -46; // px/sec moving left by default
    let setWidth = firstSet.getBoundingClientRect().width;

    const ro = new ResizeObserver(() => {
      setWidth = firstSet.getBoundingClientRect().width;
    });
    ro.observe(firstSet);

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Smoothly ease velocity negative (forward/left) <-> positive (backward/right) on hover
      const targetVelocity = hoveredRef.current ? 56 : -46;
      velocity += (targetVelocity - velocity) * Math.min(1, dt * 6.5);

      if (setWidth > 0) {
        offset += velocity * dt;
        // Seamless infinite wrap in both forward and backward directions
        while (offset <= -setWidth) offset += setWidth;
        while (offset > 0) offset -= setWidth;
        track.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  return (
    <div
      aria-label="Core tools and technologies"
      style={{ backgroundColor: 'var(--surface-header)' }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      className="relative z-10 overflow-hidden border-t border-line py-3.5 backdrop-blur-sm"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-14 bg-gradient-to-r from-bg to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-14 bg-gradient-to-l from-bg to-transparent" />

      <div
        ref={trackRef}
        className="flex w-max items-center will-change-transform motion-reduce:w-auto motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-2 motion-reduce:px-4"
      >
        <div ref={firstSetRef} className="flex shrink-0 items-center gap-7 pr-7">
          {tools.map((tool) => (
            <span
              key={tool}
              className={`inline-flex shrink-0 items-center gap-7 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors duration-200 ${
                hovered ? 'text-ink' : 'text-muted'
              }`}
            >
              <span>{tool}</span>
              <span aria-hidden="true" className="text-star/85">
                ·
              </span>
            </span>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-7 pr-7 motion-reduce:hidden" aria-hidden="true">
          {tools.map((tool) => (
            <span
              key={`dup-${tool}`}
              className={`inline-flex shrink-0 items-center gap-7 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors duration-200 ${
                hovered ? 'text-ink' : 'text-muted'
              }`}
            >
              <span>{tool}</span>
              <span className="text-star/85">·</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
