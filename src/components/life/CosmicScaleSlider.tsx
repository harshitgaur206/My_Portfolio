import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Pause, Play, Telescope } from 'lucide-react';

interface ScaleStop {
  expLabel: string;
  title: string;
  sizeNote: string;
  category: string;
  thought: string;
  kind:
    | 'atom'
    | 'chip'
    | 'circuit'
    | 'human'
    | 'rooftop'
    | 'satellite'
    | 'earth'
    | 'solar'
    | 'galaxy'
    | 'web';
}

const STOPS: ScaleStop[] = [
  {
    expLabel: '10⁻¹⁰ m',
    title: 'Silicon Atom',
    sizeNote: '0.1 nanometers',
    category: 'Micro Cosmos',
    thought: 'Every neural network, shader, and star-chart in this browser ultimately whispers through clouds of electrons around atoms.',
    kind: 'atom',
  },
  {
    expLabel: '10⁻⁶ m',
    title: 'Logic Transistor Gate',
    sizeNote: '~1 micrometer cluster',
    category: 'Compute',
    thought: 'Tiny geometric switches turning electricity into vision pipelines, equations, and music waveforms.',
    kind: 'chip',
  },
  {
    expLabel: '10⁻² m',
    title: 'Breadboard Sensor',
    sizeNote: '1 centimeter',
    category: 'Hardware',
    thought: 'Where clean software meets messy physics — motors oscillating, LEDs blinking, and sensors catching the real world.',
    kind: 'circuit',
  },
  {
    expLabel: '10⁰ m',
    title: 'One Curious Human',
    sizeNote: '~1.7 meters',
    category: 'You Are Here',
    thought: 'Dead-center between quarks and quasars. Small enough to miss a shooting star, curious enough to map the whole sky.',
    kind: 'human',
  },
  {
    expLabel: '10¹ m',
    title: 'AMU Rooftop Night',
    sizeNote: '10 meters',
    category: 'Stargazing',
    thought: 'Cold winter air after rain in Aligarh — waiting for Orion to rise cleanly over the campus skyline.',
    kind: 'rooftop',
  },
  {
    expLabel: '10⁴ m',
    title: 'Satellite Thermal Swath',
    sizeNote: '10 kilometers',
    category: 'Remote Sensing',
    thought: 'Flipping the telescope back toward Earth: reading Indo-Gangetic heat signatures and pixels painted by sunlight.',
    kind: 'satellite',
  },
  {
    expLabel: '10⁷ m',
    title: 'Planet Earth',
    sizeNote: '12,742 km across',
    category: 'Pale Blue Dot',
    thought: 'Every song ever written, every line of code, and every late-night cup of tea sharing one thin glowing atmosphere.',
    kind: 'earth',
  },
  {
    expLabel: '10¹¹ m',
    title: 'Inner Solar System',
    sizeNote: '~1 AU (Earth to Sun)',
    category: 'Orbits',
    thought: 'Eight minutes of light-travel away from the Sun — where a gentle orbital burn reshapes the far side of an ellipse.',
    kind: 'solar',
  },
  {
    expLabel: '10²¹ m',
    title: 'Milky Way Galaxy',
    sizeNote: '~105,700 light-years',
    category: 'Macro Cosmos',
    thought: 'A hundred billion suns swirling slowly through cosmic dust, and our whole neighborhood is just one quiet spiral arm.',
    kind: 'galaxy',
  },
  {
    expLabel: '10²⁶ m',
    title: 'Observable Universe',
    sizeNote: '93 billion light-years',
    category: 'Cosmic Web',
    thought: 'Filaments of galaxies stretching across space-time — the best possible reminder to stay humble and stay curious.',
    kind: 'web',
  },
];

function ScaleIllustration({ kind }: { kind: ScaleStop['kind'] }) {
  switch (kind) {
    case 'atom':
      return (
        <svg viewBox="0 0 220 220" className="h-44 w-44 sm:h-52 sm:w-52">
          {[0, 60, 120].map((rot) => (
            <g key={rot} transform={`rotate(${rot} 110 110)`}>
              <ellipse cx="110" cy="110" rx="82" ry="30" fill="none" stroke="var(--accent)" strokeWidth="1.6" strokeOpacity="0.65" />
              <motion.circle
                r="5"
                fill="var(--star)"
                animate={{
                  cx: [28, 110, 192, 110, 28],
                  cy: [110, 80, 110, 140, 110],
                }}
                transition={{ duration: 3.6 + rot * 0.015, repeat: Infinity, ease: 'easeInOut' }}
              />
            </g>
          ))}
          <motion.circle
            cx="110"
            cy="110"
            r="14"
            fill="var(--accent)"
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 2.2, repeat: Infinity }}
          />
          <circle cx="110" cy="110" r="24" fill="var(--accent)" opacity="0.18" />
        </svg>
      );
    case 'chip':
      return (
        <svg viewBox="0 0 220 220" className="h-44 w-44 sm:h-52 sm:w-52">
          {[62, 86, 110, 134, 158].map((pos, i) => (
            <g key={pos}>
              <line x1={pos} y1="36" x2={pos} y2="184" stroke="var(--border-strong)" strokeWidth="2" />
              <line x1="36" y1={pos} x2="184" y2={pos} stroke="var(--border-strong)" strokeWidth="2" />
              <motion.circle
                cx={pos}
                cy={pos}
                r="3.5"
                fill="var(--star)"
                animate={{ opacity: [0.25, 1, 0.25] }}
                transition={{ duration: 1.8, delay: i * 0.25, repeat: Infinity }}
              />
            </g>
          ))}
          <rect x="66" y="66" width="88" height="88" rx="14" fill="var(--surface)" stroke="var(--accent)" strokeWidth="2.5" />
          <motion.rect
            x="84"
            y="84"
            width="52"
            height="52"
            rx="8"
            fill="var(--accent-soft)"
            stroke="var(--star)"
            strokeWidth="1.6"
            animate={{ opacity: [0.55, 1, 0.55] }}
            transition={{ duration: 2.2, repeat: Infinity }}
          />
        </svg>
      );
    case 'circuit':
      return (
        <svg viewBox="0 0 220 220" className="h-44 w-44 sm:h-52 sm:w-52">
          <rect x="44" y="66" width="132" height="88" rx="14" fill="var(--surface)" stroke="var(--border-strong)" strokeWidth="2" />
          {[64, 88, 112, 136, 156].map((x) => (
            <circle key={x} cx={x} cy="92" r="3" fill="var(--muted)" />
          ))}
          {[64, 88, 112, 136, 156].map((x) => (
            <circle key={x} cx={x} cy="128" r="3" fill="var(--muted)" />
          ))}
          <path d="M64 92 C 64 50, 136 50, 136 92" fill="none" stroke="var(--accent)" strokeWidth="2.5" />
          <motion.circle
            cx="112"
            cy="110"
            r="14"
            fill="var(--star)"
            animate={{ opacity: [0.4, 1, 0.4], scale: [0.95, 1.12, 0.95] }}
            transition={{ duration: 1.6, repeat: Infinity }}
          />
          <circle cx="112" cy="110" r="24" fill="var(--star)" opacity="0.16" />
        </svg>
      );
    case 'human':
      return (
        <svg viewBox="0 0 220 220" className="h-44 w-44 sm:h-52 sm:w-52">
          <circle cx="110" cy="110" r="82" fill="none" stroke="var(--accent)" strokeDasharray="5 6" strokeOpacity="0.45" />
          {/* Stylized seated figure silhouette with headphones looking up */}
          <circle cx="110" cy="84" r="18" fill="var(--text)" />
          <path d="M90 83 Q110 56 130 83" fill="none" stroke="var(--accent)" strokeWidth="4.5" strokeLinecap="round" />
          <rect x="85" y="79" width="8" height="16" rx="4" fill="var(--star)" />
          <rect x="127" y="79" width="8" height="16" rx="4" fill="var(--star)" />
          <path d="M74 156 C 78 118, 142 118, 146 156 Z" fill="var(--accent)" />
          <motion.circle
            cx="148"
            cy="58"
            r="4"
            fill="var(--star)"
            animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.3, 0.8] }}
            transition={{ duration: 2.4, repeat: Infinity }}
          />
          <motion.circle
            cx="72"
            cy="52"
            r="2.5"
            fill="var(--accent)"
            animate={{ opacity: [0.2, 0.9, 0.2] }}
            transition={{ duration: 3, repeat: Infinity, delay: 0.7 }}
          />
        </svg>
      );
    case 'rooftop':
      return (
        <svg viewBox="0 0 220 220" className="h-44 w-44 sm:h-52 sm:w-52">
          <path d="M26 176 L26 132 L80 132 L80 150 L144 150 L144 126 L194 126 L194 176 Z" fill="var(--surface-soft)" stroke="var(--border-strong)" strokeWidth="2" />
          <line x1="112" y1="150" x2="100" y2="122" stroke="var(--accent)" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="100" y1="122" x2="128" y2="102" stroke="var(--text)" strokeWidth="5" strokeLinecap="round" />
          {[
            [56, 56], [96, 42], [148, 52], [174, 82], [68, 90],
          ].map(([x, y], i) => (
            <motion.circle
              key={i}
              cx={x}
              cy={y}
              r={i % 2 === 0 ? 3.2 : 2.2}
              fill={i % 2 === 0 ? 'var(--star)' : 'var(--text)'}
              animate={{ opacity: [0.35, 1, 0.35] }}
              transition={{ duration: 2.1 + i * 0.3, repeat: Infinity }}
            />
          ))}
        </svg>
      );
    case 'satellite':
      return (
        <svg viewBox="0 0 220 220" className="h-44 w-44 sm:h-52 sm:w-52">
          <motion.path
            d="M42 158 Q110 120 178 158 L194 192 L26 192 Z"
            fill="var(--accent-soft)"
            stroke="var(--accent)"
            strokeWidth="1.5"
            animate={{ opacity: [0.55, 0.9, 0.55] }}
            transition={{ duration: 2.8, repeat: Infinity }}
          />
          <polygon points="110,76 58,162 162,162" fill="var(--star)" opacity="0.16" />
          <g transform="translate(110 66) rotate(-18)">
            <rect x="-14" y="-12" width="28" height="24" rx="4" fill="var(--text)" />
            <rect x="-52" y="-7" width="32" height="14" rx="2" fill="var(--accent)" />
            <rect x="20" y="-7" width="32" height="14" rx="2" fill="var(--accent)" />
          </g>
        </svg>
      );
    case 'earth':
      return (
        <svg viewBox="0 0 220 220" className="h-44 w-44 sm:h-52 sm:w-52">
          <circle cx="110" cy="110" r="76" fill="var(--accent-soft)" />
          <circle cx="110" cy="110" r="58" fill="var(--surface)" stroke="var(--accent)" strokeWidth="2.5" />
          <path d="M74 92 Q96 74 118 90 Q126 108 106 122 Q88 128 74 108 Z" fill="var(--accent)" opacity="0.82" />
          <path d="M128 118 Q148 112 154 134 Q142 152 126 142 Z" fill="var(--star)" opacity="0.78" />
          <motion.g
            animate={{ rotate: 360 }}
            transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
            style={{ transformOrigin: '110px 110px', transformBox: 'view-box' }}
          >
            <circle cx="186" cy="110" r="6" fill="var(--star)" />
          </motion.g>
        </svg>
      );
    case 'solar':
      return (
        <svg viewBox="0 0 220 220" className="h-44 w-44 sm:h-52 sm:w-52">
          <circle cx="110" cy="110" r="18" fill="var(--star)" />
          <circle cx="110" cy="110" r="28" fill="var(--star)" opacity="0.22" />
          {[
            { r: 42, sz: 4, dur: 4.5, col: 'var(--muted)' },
            { r: 64, sz: 6, dur: 7.5, col: 'var(--accent)' },
            { r: 86, sz: 5, dur: 11, col: 'var(--star)' },
          ].map((o) => (
            <g key={o.r}>
              <circle cx="110" cy="110" r={o.r} fill="none" stroke="var(--border-strong)" strokeDasharray="3 5" />
              <motion.g
                animate={{ rotate: 360 }}
                transition={{ duration: o.dur, repeat: Infinity, ease: 'linear' }}
                style={{ transformOrigin: '110px 110px', transformBox: 'view-box' }}
              >
                <circle cx={110 + o.r} cy="110" r={o.sz} fill={o.col} />
              </motion.g>
            </g>
          ))}
        </svg>
      );
    case 'galaxy':
      return (
        <svg viewBox="0 0 220 220" className="h-44 w-44 sm:h-52 sm:w-52">
          <motion.g
            animate={{ rotate: 360 }}
            transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
            style={{ transformOrigin: '110px 110px', transformBox: 'view-box' }}
          >
            {[0, 90, 180, 270].map((a) => (
              <path
                key={a}
                transform={`rotate(${a} 110 110)`}
                d="M110 110 C 138 92, 166 106, 178 136"
                fill="none"
                stroke={a % 180 === 0 ? 'var(--accent)' : 'var(--star)'}
                strokeWidth="5"
                strokeLinecap="round"
                strokeOpacity="0.65"
              />
            ))}
          </motion.g>
          <circle cx="110" cy="110" r="18" fill="var(--text)" opacity="0.88" />
          <circle cx="110" cy="110" r="34" fill="var(--star)" opacity="0.2" />
        </svg>
      );
    case 'web':
      return (
        <svg viewBox="0 0 220 220" className="h-44 w-44 sm:h-52 sm:w-52">
          {[
            [42, 68, 92, 46], [92, 46, 152, 62], [152, 62, 182, 118],
            [182, 118, 146, 174], [146, 174, 82, 168], [82, 168, 42, 122],
            [42, 122, 42, 68], [92, 46, 110, 110], [152, 62, 110, 110],
            [146, 174, 110, 110], [82, 168, 110, 110], [42, 122, 110, 110],
          ].map(([x1, y1, x2, y2], idx) => (
            <line
              key={idx}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="var(--accent)"
              strokeOpacity="0.48"
              strokeWidth="1.4"
            />
          ))}
          {[
            [42, 68], [92, 46], [152, 62], [182, 118], [146, 174], [82, 168], [42, 122], [110, 110],
          ].map(([cx, cy], idx) => (
            <motion.circle
              key={idx}
              cx={cx}
              cy={cy}
              r={idx === 7 ? 7 : 4.2}
              fill={idx % 2 === 0 ? 'var(--star)' : 'var(--accent)'}
              animate={{ opacity: [0.55, 1, 0.55] }}
              transition={{ duration: 2 + idx * 0.25, repeat: Infinity }}
            />
          ))}
        </svg>
      );
  }
}

export function CosmicScaleSlider() {
  const [index, setIndex] = useState(3); // Starts at "One Curious Human"
  const [autoPlay, setAutoPlay] = useState(false);

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % STOPS.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [autoPlay]);

  const stop = STOPS[index];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5 }}
      style={{ boxShadow: 'var(--shadow-card)' }}
      className="relative overflow-hidden rounded-[28px] border border-line bg-surface p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.1em] text-accent">
          <Telescope className="h-3.5 w-3.5" />
          <span>Powers of Ten · 36 Orders of Magnitude</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
            disabled={index === 0}
            aria-label="Zoom in"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface-soft text-ink transition hover:border-accent disabled:opacity-35"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setAutoPlay((p) => !p)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] transition ${
              autoPlay
                ? 'border-accent bg-accent text-accent-ink'
                : 'border-accent-border bg-accent-soft text-accent hover:scale-105'
            }`}
          >
            {autoPlay ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            <span>{autoPlay ? 'Pause Tour' : 'Auto Journey'}</span>
          </button>
          <button
            type="button"
            onClick={() => setIndex((i) => Math.min(STOPS.length - 1, i + 1))}
            disabled={index === STOPS.length - 1}
            aria-label="Zoom out"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface-soft text-ink transition hover:border-accent disabled:opacity-35"
          >
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Main Visual Scale Stage */}
      <div className="mt-6 grid items-center gap-6 md:grid-cols-12">
        <div className="relative flex min-h-[240px] items-center justify-center overflow-hidden rounded-2xl border border-line bg-surface-soft md:col-span-5">
          <div aria-hidden="true" className="blueprint-grid pointer-events-none absolute inset-0 opacity-45" />
          {/* Concentric scale pulse rings */}
          <div aria-hidden="true" className="pointer-events-none absolute h-36 w-36 rounded-full border border-accent/20" />
          <div aria-hidden="true" className="pointer-events-none absolute h-56 w-56 rounded-full border border-star/15" />

          <AnimatePresence mode="wait">
            <motion.div
              key={stop.kind}
              initial={{ opacity: 0, scale: 0.72, rotate: -6 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 1.26, rotate: 6 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex items-center justify-center"
            >
              <ScaleIllustration kind={stop.kind} />
            </motion.div>
          </AnimatePresence>

          <span className="pointer-events-none absolute top-3 left-3 rounded-full border border-line bg-surface/85 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-star tabular-nums backdrop-blur-sm">
            {stop.expLabel}
          </span>
        </div>

        <div className="md:col-span-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={stop.expLabel}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.26 }}
            >
              <p className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-star">
                {stop.category} · {stop.sizeNote}
              </p>
              <h3 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                {stop.title}
              </h3>
              <p className="mt-3 max-w-xl text-sm leading-[1.8] text-muted sm:text-base">
                {stop.thought}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Interactive Logarithmic Slider */}
          <div className="mt-7">
            <input
              type="range"
              min={0}
              max={STOPS.length - 1}
              step={1}
              value={index}
              onChange={(e) => {
                setAutoPlay(false);
                setIndex(parseInt(e.target.value, 10));
              }}
              aria-label="Cosmic scale exponent slider"
              className="h-2 w-full cursor-pointer appearance-none rounded-full bg-surface-soft accent-[var(--accent)]"
            />
            <div className="mt-3 flex flex-wrap justify-between gap-1.5">
              {STOPS.map((s, idx) => {
                const active = idx === index;
                return (
                  <button
                    key={s.expLabel}
                    type="button"
                    onClick={() => {
                      setAutoPlay(false);
                      setIndex(idx);
                    }}
                    className={`rounded-full px-2 py-0.5 font-mono text-[9.5px] tabular-nums transition ${
                      active
                        ? 'bg-accent font-semibold text-accent-ink'
                        : 'text-muted hover:bg-surface-soft hover:text-ink'
                    }`}
                  >
                    {s.expLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
