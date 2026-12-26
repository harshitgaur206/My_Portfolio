import { motion } from 'framer-motion';
import { Cpu } from 'lucide-react';

// 45-degree chamfered PCB routing traces sweeping quietly behind the editorial copy
const TRACES = [
  { d: 'M 420 -8 L 360 52 L 360 112 L 296 176 L 190 176', dur: 4.8, delay: 0, color: 'var(--accent)' },
  { d: 'M 448 34 L 388 94 L 388 158 L 328 218 L 220 218', dur: 5.6, delay: 1.2, color: 'var(--star)' },
  { d: 'M 460 88 L 412 136 L 412 204 L 356 260 L 140 260', dur: 6.2, delay: 0.6, color: 'var(--accent)' },
  { d: 'M 332 -8 L 332 64 L 288 108 L 246 108', dur: 4.2, delay: 1.9, color: 'var(--highlight)' },
] as const;

const VIAS = [
  { cx: 190, cy: 176, r: 4.2, ring: 'var(--accent)' },
  { cx: 220, cy: 218, r: 3.6, ring: 'var(--star)' },
  { cx: 246, cy: 108, r: 3.8, ring: 'var(--highlight)' },
  { cx: 360, cy: 112, r: 3, ring: 'var(--accent)' },
  { cx: 388, cy: 158, r: 3, ring: 'var(--star)' },
  { cx: 356, cy: 260, r: 3.2, ring: 'var(--accent)' },
] as const;

/**
 * Calm editorial hardware card featuring etched 45°-chamfered PCB copper traces
 * with slow traveling signal pulses — zero widget clutter, pure kinetic craft.
 */
export function HardwareTraceCard() {
  return (
    <article className="group relative flex h-full min-h-[270px] w-full min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-line bg-surface p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-accent-border hover:shadow-[var(--shadow-card)] sm:min-h-[290px] sm:p-7">
      {/* Full-bleed kinetic PCB trace sculpture */}
      <svg
        viewBox="0 0 460 280"
        preserveAspectRatio="xMaxYMid slice"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-25 transition-opacity duration-500 group-hover:opacity-90 sm:opacity-55"
        style={{
          maskImage: 'linear-gradient(to left, rgba(0,0,0,1) 34%, rgba(0,0,0,0.28) 68%, rgba(0,0,0,0) 94%)',
          WebkitMaskImage: 'linear-gradient(to left, rgba(0,0,0,1) 34%, rgba(0,0,0,0.28) 68%, rgba(0,0,0,0) 94%)',
        }}
      >
        {/* Fine etched grid dots */}
        <defs>
          <pattern id="pcb-etch-dots" width="18" height="18" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="0.9" fill="var(--border-strong)" opacity="0.6" />
          </pattern>
        </defs>
        <rect width="460" height="280" fill="url(#pcb-etch-dots)" />

        {/* Static copper base tracks */}
        {TRACES.map((t, i) => (
          <g key={i}>
            <path
              d={t.d}
              fill="none"
              stroke="var(--border-strong)"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Traveling luminous signal packet */}
            <path
              d={t.d}
              fill="none"
              stroke={t.color}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="34 260"
              className="pcb-signal-pulse"
              style={{
                animationDuration: `${t.dur}s`,
                animationDelay: `${t.delay}s`,
              }}
            />
          </g>
        ))}

        {/* Copper plated solder via rings */}
        {VIAS.map((v, i) => (
          <g key={i}>
            <circle cx={v.cx} cy={v.cy} r={v.r + 3.5} fill="none" stroke={v.ring} strokeOpacity="0.32" strokeWidth="1" />
            <circle cx={v.cx} cy={v.cy} r={v.r} fill="var(--surface)" stroke={v.ring} strokeWidth="2" />
          </g>
        ))}

        {/* Subtle minimalist IC footprint silhouette */}
        <g transform="translate(382, 42)" opacity="0.5">
          <rect x="0" y="0" width="44" height="44" rx="6" fill="var(--surface)" stroke="var(--accent)" strokeWidth="1.2" />
          <circle cx="10" cy="10" r="2.2" fill="var(--accent)" />
        </g>
      </svg>

      {/* Top row: minimal catalog label */}
      <div className="relative z-10 flex items-center gap-2.5">
        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-accent-border bg-accent-soft text-accent transition-transform duration-300 group-hover:scale-105">
          <Cpu className="h-4 w-4" />
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-accent">
          01 · Hands-On Hardware
        </span>
      </div>

      {/* Middle editorial statement */}
      <div className="relative z-10 my-8 max-w-[260px] sm:max-w-[300px]">
        <h3 className="font-display text-2xl font-bold leading-[1.12] tracking-tight text-ink sm:text-[26px]">
          Breadboards &amp; Soldering
        </h3>
        <p className="mt-3 text-sm leading-[1.7] text-muted">
          From jumper-wire chaos to working prototypes — I learn fastest when real circuits light up on the desk.
        </p>
      </div>

      {/* Quiet hairline footer */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3.5 font-mono text-[10px] uppercase tracking-[0.09em] text-muted">
        <span className="inline-flex items-center gap-1.5 text-ink/85">
          <motion.span
            aria-hidden="true"
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            className="h-1.5 w-1.5 rounded-full bg-accent"
          />
          <span>Arduino · ESP32 · Sensors</span>
        </span>
        <span className="text-muted/80">Multimeter · Relays</span>
      </div>
    </article>
  );
}
