import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Mic } from 'lucide-react';

const STAGE_MOMENTS = [
  'Pulling the room in early.',
  'Turning complex tech into human stories.',
  'Calm pacing & open-floor Q&A.',
] as const;

const EQ_BARS = [
  { base: 34, dur: 1.4, delay: 0 },
  { base: 68, dur: 1.1, delay: 0.18 },
  { base: 46, dur: 1.55, delay: 0.34 },
  { base: 84, dur: 1.25, delay: 0.1 },
  { base: 54, dur: 1.45, delay: 0.28 },
  { base: 38, dur: 1.2, delay: 0.44 },
] as const;

/**
 * Calm, mobile-first editorial card for Campus Event Hosting:
 * soft overhead spotlight dome + always-visible sculptural condenser mic
 * with expanding acoustic wave arcs + breathing live cadence bars & rotating cues.
 */
export function StageAcousticCard() {
  const [momentIdx, setMomentIdx] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) return;
    const id = window.setInterval(() => {
      setMomentIdx((prev) => (prev + 1) % STAGE_MOMENTS.length);
    }, 3400);
    return () => window.clearInterval(id);
  }, []);

  return (
    <article className="group relative flex h-full min-h-[268px] w-full min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-line bg-surface p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-star-border hover:shadow-[var(--shadow-card)] sm:min-h-[290px] sm:p-7">
      {/* Soft diffused overhead auditorium spotlight dome (no harsh triangle edge) */}
      <div
        aria-hidden="true"
        className="stage-beam-pan pointer-events-none absolute -top-24 -right-12 h-[300px] w-[300px] rounded-full blur-[54px] opacity-55 transition-opacity duration-500 group-hover:opacity-80 sm:h-[360px] sm:w-[360px]"
        style={{
          background:
            'radial-gradient(circle at 60% 35%, var(--star-soft) 0%, var(--accent-soft) 42%, transparent 72%)',
        }}
      />

      {/* Always-visible minimal condenser mic + gently radiating acoustic wave rings */}
      <svg
        viewBox="0 0 220 220"
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 top-1/2 h-[186px] w-[186px] -translate-y-1/2 opacity-48 transition-opacity duration-500 group-hover:opacity-95 sm:right-2 sm:h-[228px] sm:w-[228px] sm:opacity-75"
        style={{
          maskImage: 'linear-gradient(to left, rgba(0,0,0,1) 46%, rgba(0,0,0,0.22) 82%, rgba(0,0,0,0) 100%)',
          WebkitMaskImage:
            'linear-gradient(to left, rgba(0,0,0,1) 46%, rgba(0,0,0,0.22) 82%, rgba(0,0,0,0) 100%)',
        }}
      >
        {/* Expanding concentric voice ripples */}
        <circle
          cx="128"
          cy="94"
          r="34"
          fill="none"
          stroke="var(--star)"
          strokeWidth="1.2"
          className="stage-ripple stage-ripple-1"
        />
        <circle
          cx="128"
          cy="94"
          r="34"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="1"
          className="stage-ripple stage-ripple-2"
        />
        <circle
          cx="128"
          cy="94"
          r="34"
          fill="none"
          stroke="var(--star)"
          strokeWidth="1"
          className="stage-ripple stage-ripple-3"
        />

        {/* Delicate arc guides */}
        <path
          d="M 80 62 A 56 56 0 0 0 80 126"
          fill="none"
          stroke="var(--border-strong)"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <path
          d="M 176 62 A 56 56 0 0 1 176 126"
          fill="none"
          stroke="var(--border-strong)"
          strokeWidth="1.1"
          strokeLinecap="round"
        />

        {/* Minimal condenser microphone silhouette */}
        <g className="text-star/80 transition-colors duration-300 group-hover:text-accent">
          <rect
            x="112"
            y="58"
            width="32"
            height="56"
            rx="16"
            fill="var(--surface)"
            fillOpacity="0.65"
            stroke="currentColor"
            strokeWidth="2"
          />
          <line x1="112" y1="76" x2="144" y2="76" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.55" />
          <line x1="112" y1="86" x2="144" y2="86" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.55" />
          <line x1="112" y1="96" x2="144" y2="96" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.55" />
          <path
            d="M 100 94 A 28 28 0 0 0 156 94"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line x1="128" y1="122" x2="128" y2="162" stroke="currentColor" strokeWidth="2" />
          <line x1="108" y1="162" x2="148" y2="162" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="128" cy="122" r="2.6" fill="var(--accent)" />
        </g>
      </svg>

      {/* Top row: crisp catalog badge + subtle live AMU indicator */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-star-border bg-star-soft text-star transition-transform duration-300 group-hover:scale-105">
            <Mic className="h-4 w-4" />
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-star">
            02 · Live On Stage
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/85 px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-muted backdrop-blur-xs">
          <span className="h-1.5 w-1.5 rounded-full bg-accent motion-safe:animate-pulse" aria-hidden="true" />
          <span>AMU</span>
        </span>
      </div>

      {/* Middle editorial statement — padded right on mobile so copy breathes cleanly past mic sculpture */}
      <div className="relative z-10 my-6 max-w-[205px] min-[390px]:max-w-[224px] sm:my-8 sm:max-w-[285px]">
        <h3 className="font-display text-[22px] font-bold leading-[1.12] tracking-tight text-ink sm:text-[26px]">
          Hosting Campus Events
        </h3>
        <p className="mt-2.5 text-[13.5px] leading-[1.66] text-muted sm:mt-3 sm:text-sm sm:leading-[1.7]">
          Translating ideas live in front of a room with calm pacing, warm energy, and natural crowd Q&amp;A.
        </p>
      </div>

      {/* Quiet bottom cue strip with breathing acoustic cadence bars */}
      <div className="relative z-10 flex items-center justify-between gap-3 border-t border-line pt-3.5">
        <div className="min-w-0 flex-1 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.p
              key={momentIdx}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="truncate font-serif text-xs italic text-ink/85 sm:text-[12.5px]"
            >
              &ldquo;{STAGE_MOMENTS[momentIdx]}&rdquo;
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <span aria-hidden="true" className="inline-flex h-3.5 items-end gap-[2.5px]">
            {EQ_BARS.map((bar, i) => (
              <span
                key={i}
                className="stage-eq-bar w-[2px] rounded-full bg-star/75 group-hover:bg-accent"
                style={{
                  height: `${bar.base}%`,
                  animationDuration: `${bar.dur}s`,
                  animationDelay: `${bar.delay}s`,
                }}
              />
            ))}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.09em] text-muted tabular-nums">
            0{momentIdx + 1} / 0{STAGE_MOMENTS.length}
          </span>
        </div>
      </div>
    </article>
  );
}
