import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  Cpu,
  ImagePlus,
  Maximize2,
  Mic,
  Users,
  X,
} from 'lucide-react';
import { MENTORING_PHOTOS, MENTORING_STAGES, MentoringPhoto } from '../content/mentoring';
import { SectionLabel } from './SectionLabel';
import { Reveal } from './Reveal';

const CIRCUIT_MODES = {
  off: { label: 'Off', status: 'Idle', volts: '0.0V', amps: '0 mA', glow: 'var(--star-soft)' },
  pulse: { label: 'Pulse', status: 'Running', volts: '3.3V', amps: '12 mA', glow: 'var(--star-soft)' },
  on: { label: '5V On', status: 'Live', volts: '5.0V', amps: '20 mA', glow: 'var(--accent-soft)' },
} as const;

type CircuitMode = keyof typeof CIRCUIT_MODES;

const BREADBOARD_PINS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as const;

const STAGE_CUES = {
  opening: {
    label: 'Opening',
    note: 'Setting the energy and pulling the room in.',
    bars: [0.38, 0.72, 0.55, 0.92, 0.64, 0.85, 0.42, 0.76, 0.5, 0.88, 0.58, 0.44],
  },
  keynote: {
    label: 'Talk',
    note: 'Turning complex tech into clear, human stories.',
    bars: [0.5, 0.62, 0.78, 0.7, 0.84, 0.66, 0.74, 0.58, 0.8, 0.68, 0.52, 0.48],
  },
  qa: {
    label: 'Q&A',
    note: 'Calm pacing, real curiosity, open floor.',
    bars: [0.28, 0.45, 0.64, 0.38, 0.78, 0.52, 0.34, 0.68, 0.46, 0.3, 0.58, 0.36],
  },
} as const;

type StageCue = keyof typeof STAGE_CUES;

export function BeyondCodeShowcase() {
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [lightboxPhoto, setLightboxPhoto] = useState<MentoringPhoto | null>(null);
  const [circuitMode, setCircuitMode] = useState<CircuitMode>('on');
  const [onAir, setOnAir] = useState(true);
  const [stageCue, setStageCue] = useState<StageCue>('opening');

  const activeCircuit = CIRCUIT_MODES[circuitMode];
  const activeCue = STAGE_CUES[stageCue];
  const powered = circuitMode !== 'off';

  const activePhoto = MENTORING_PHOTOS[activePhotoIdx];
  const activeStage =
    MENTORING_STAGES.find((s) => s.id === activePhoto.stage) ?? MENTORING_STAGES[0];
  const hasRealPhotos = MENTORING_PHOTOS.some((p) => Boolean(p.src));

  const goPrev = () =>
    setActivePhotoIdx((prev) => (prev - 1 + MENTORING_PHOTOS.length) % MENTORING_PHOTOS.length);
  const goNext = () =>
    setActivePhotoIdx((prev) => (prev + 1) % MENTORING_PHOTOS.length);

  useEffect(() => {
    if (!lightboxPhoto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxPhoto(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxPhoto]);

  return (
    <section id="beyond-code" className="mt-20 scroll-mt-24 border-t border-line pt-14">
      <Reveal>
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div className="flex items-center gap-2.5">
            <Compass className="h-4 w-4 text-star" />
            <SectionLabel index="05" label="Beyond Code" className="mb-0" />
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-star">
            Spotlight · Mentoring Students
          </p>
        </div>
      </Reveal>

      {/* Featured Spotlight: Mentoring Students + Real-Photo Gallery Stage */}
      <Reveal delay={0.05}>
        <article className="mt-8 overflow-hidden rounded-2xl border border-accent-border/80 bg-surface p-5 sm:p-7 md:p-8">
          <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            {/* Left: Interactive Photo Stage + Filmstrip */}
            <div>
              <div className="group/photo relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-line-strong bg-surface-soft">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activePhoto.id}
                    initial={{ opacity: 0, scale: 1.015 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25, ease: 'easeOut' }}
                    className="h-full w-full"
                  >
                    {activePhoto.src ? (
                      <button
                        type="button"
                        onClick={() => setLightboxPhoto(activePhoto)}
                        aria-label={`Expand photo: ${activePhoto.title}`}
                        className="relative block h-full w-full cursor-zoom-in text-left"
                      >
                        <img
                          src={activePhoto.src}
                          alt={activePhoto.alt}
                          className="h-full w-full object-cover object-[50%_32%] transition-transform duration-500 group-hover/photo:scale-[1.03]"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/65 via-black/20 to-transparent"
                        />
                        <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full border border-white/25 bg-black/55 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-white backdrop-blur-sm">
                          <Maximize2 className="h-3 w-3" />
                          <span>Zoom</span>
                        </span>
                      </button>
                    ) : (
                      <div className="blueprint-grid flex h-full w-full flex-col items-center justify-center p-6 text-center">
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-accent-border bg-surface text-accent">
                          <ImagePlus className="h-5 w-5" />
                        </span>
                        <p className="mt-4 font-display text-lg font-semibold text-ink">
                          {activePhoto.title}
                        </p>
                        <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted">
                          Photo slot ready — drop your outreach photo in{' '}
                          <span className="font-mono text-ink/85">public/images/mentoring/</span> or upload it in chat
                          to wire in.
                        </p>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

                {/* Prev / Next arrows */}
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous mentoring photo"
                  className="absolute top-1/2 left-2.5 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-line-strong bg-surface/90 text-ink backdrop-blur-sm transition-colors hover:border-accent hover:text-accent sm:left-3 sm:h-9 sm:w-9"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next mentoring photo"
                  className="absolute top-1/2 right-2.5 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-line-strong bg-surface/90 text-ink backdrop-blur-sm transition-colors hover:border-accent hover:text-accent sm:right-3 sm:h-9 sm:w-9"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>

                {/* Bottom slide meta strip */}
                <div className="pointer-events-none absolute right-2.5 bottom-2.5 left-2.5 flex items-center justify-between gap-2 sm:right-3 sm:bottom-3 sm:left-3">
                  <span className="min-w-0 truncate rounded-full border border-line-strong bg-surface/90 px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.07em] text-ink backdrop-blur-sm sm:px-3 sm:text-[10px]">
                    {activePhoto.meta}
                  </span>
                  <span className="shrink-0 rounded-full border border-line-strong bg-surface/90 px-2.5 py-1 font-mono text-[9.5px] text-star tabular-nums backdrop-blur-sm sm:text-[10px]">
                    0{activePhotoIdx + 1} / 0{MENTORING_PHOTOS.length}
                  </span>
                </div>
              </div>

              {/* Thumbnail strip */}
              <div className="mt-3 grid grid-cols-3 gap-2.5">
                {MENTORING_PHOTOS.map((photo, idx) => {
                  const selected = idx === activePhotoIdx;
                  return (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() => setActivePhotoIdx(idx)}
                      aria-current={selected ? 'true' : undefined}
                      className={`group relative overflow-hidden rounded-lg border text-left transition-all duration-200 ${
                        selected
                          ? 'border-accent ring-1 ring-accent/40'
                          : 'border-line bg-surface-soft hover:border-line-strong'
                      }`}
                    >
                      <div className="aspect-[16/9] w-full overflow-hidden bg-surface-soft">
                        {photo.src ? (
                          <img
                            src={photo.src}
                            alt=""
                            className={`h-full w-full object-cover object-[50%_32%] transition-opacity ${
                              selected ? 'opacity-100' : 'opacity-65 group-hover:opacity-95'
                            }`}
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center px-2">
                            <span
                              className={`font-mono text-[10px] uppercase tracking-[0.08em] ${
                                selected ? 'text-accent' : 'text-muted'
                              }`}
                            >
                              {photo.stage}
                            </span>
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Story + Interactive Stage Sync + Verified Impact */}
            <div className="flex h-full flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-accent">
                    <Users className="h-3.5 w-3.5" />
                    <span>Mentoring Students</span>
                  </span>
                  <span className="font-display text-2xl font-bold text-star tabular-nums">100+</span>
                </div>

                <h3 className="mt-3 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                  Taking robotics into school classrooms.
                </h3>

                {/* Stage switcher synced directly to the gallery photo */}
                <div className="mt-5 flex items-center gap-1.5 rounded-xl border border-line bg-surface-soft p-1.5">
                  {MENTORING_STAGES.map((stage, idx) => {
                    const active = stage.id === activePhoto.stage;
                    return (
                      <button
                        key={stage.id}
                        type="button"
                        onClick={() => setActivePhotoIdx(idx)}
                        className={`flex-1 rounded-lg px-1.5 py-2 font-mono text-[9.5px] uppercase tracking-[0.06em] transition-all duration-200 sm:px-2 sm:text-[10px] ${
                          active
                            ? 'bg-ink font-semibold text-bg'
                            : 'text-muted hover:text-ink'
                        }`}
                      >
                        {stage.label}
                      </button>
                    );
                  })}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeStage.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="mt-4"
                  >
                    <p className="font-display text-base font-semibold text-ink">
                      {activeStage.headline}
                    </p>
                    <p className="mt-1.5 text-sm leading-[1.7] text-muted">
                      {activeStage.description}
                    </p>
                    <p className="mt-2 font-mono text-[10.5px] text-muted/90">
                      {activePhoto.caption}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                  {hasRealPhotos ? 'Click photo to zoom' : 'VyomikX · AMU Outreach'}
                </span>
                <Link
                  to="/projects/vyomikx"
                  className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-bg transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent hover:text-accent-ink"
                >
                  <span>VyomikX story</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        </article>
      </Reveal>

      {/* Secondary Row: Animated Interactive Workbench & Stage Console Cards */}
      <div className="mt-5 grid gap-5 md:grid-cols-2">
        {/* Card 1: Breadboards & Soldering — Interactive Mini Circuit Board */}
        <Reveal delay={0.08}>
          <article className="group relative flex h-full flex-col justify-between gap-4 overflow-hidden rounded-2xl border border-line bg-surface p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-accent-border hover:shadow-[var(--shadow-card)] sm:p-6">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-14 -right-14 h-36 w-36 rounded-full opacity-55 blur-3xl transition-opacity duration-300 group-hover:opacity-100"
              style={{ background: activeCircuit.glow }}
            />

            <div className="relative z-10 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-accent-border bg-accent-soft text-accent transition-transform duration-200 group-hover:rotate-6">
                    <Cpu className="h-4.5 w-4.5" />
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold leading-tight text-ink">
                      Breadboards &amp; Soldering
                    </h3>
                    <p className="font-mono text-[9px] uppercase tracking-[0.09em] text-muted">
                      Interactive Circuit Board
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  From jumper-wire chaos to working prototypes — I learn fastest when real hardware lights up on the desk.
                </p>
              </div>

              <span
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.09em] ${
                  powered
                    ? 'border-accent-border bg-accent-soft text-accent'
                    : 'border-line-strong bg-surface-soft text-muted'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    circuitMode === 'pulse'
                      ? 'bg-accent motion-safe:animate-ping'
                      : powered
                        ? 'bg-accent'
                        : 'bg-muted/60'
                  }`}
                />
                <span>{activeCircuit.status}</span>
              </span>
            </div>

            {/* Interactive Mini Breadboard + Flowing Current + 3 LEDs */}
            <div className="relative z-10 rounded-xl border border-line bg-surface-soft/90 p-3.5">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1 rounded-full border border-line bg-surface p-0.5">
                  {(['off', 'pulse', 'on'] as const).map((m) => {
                    const active = circuitMode === m;
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setCircuitMode(m)}
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.07em] transition ${
                          active
                            ? 'bg-ink font-semibold text-bg'
                            : 'text-muted hover:text-ink'
                        }`}
                      >
                        {CIRCUIT_MODES[m].label}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-2.5 font-mono text-[9px] uppercase tracking-[0.06em] text-muted tabular-nums">
                  <span><strong className="text-ink">{activeCircuit.volts}</strong></span>
                  <span><strong className="text-accent">{activeCircuit.amps}</strong></span>
                </div>
              </div>

              {/* Mini Breadboard SVG: pins, power rail, resistor, animated jumper wire, glowing LEDs */}
              <svg viewBox="0 0 240 62" className="h-[60px] w-full overflow-visible" aria-hidden="true">
                {/* Breadboard base body */}
                <rect
                  x="2"
                  y="3"
                  width="236"
                  height="56"
                  rx="8"
                  fill="var(--surface)"
                  stroke="var(--border-strong)"
                  strokeWidth="1"
                />
                {/* Power rail stripe */}
                <line x1="12" y1="12" x2="228" y2="12" stroke="var(--accent)" strokeOpacity={powered ? 0.55 : 0.22} strokeWidth="1" />
                <line x1="12" y1="50" x2="228" y2="50" stroke="var(--star)" strokeOpacity={powered ? 0.55 : 0.22} strokeWidth="1" />

                {/* Pin socket rows */}
                {BREADBOARD_PINS.map((i) => {
                  const px = 18 + i * 18.5;
                  return (
                    <g key={i}>
                      <circle cx={px} cy="21" r="1.4" fill="var(--border-strong)" />
                      <circle cx={px} cy="41" r="1.4" fill="var(--border-strong)" />
                    </g>
                  );
                })}

                {/* Main jumper wire trace */}
                <path
                  d="M 18 12 L 18 31 L 68 31 M 102 31 L 210 31 L 210 50"
                  fill="none"
                  stroke={powered ? 'var(--accent)' : 'var(--border-strong)'}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeOpacity={powered ? 0.35 : 0.7}
                />

                {/* Animated flowing current dashes */}
                {powered && (
                  <motion.path
                    d="M 18 12 L 18 31 L 68 31 M 102 31 L 210 31 L 210 50"
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeDasharray="6 10"
                    animate={{ strokeDashoffset: [0, -32] }}
                    transition={{
                      duration: circuitMode === 'pulse' ? 0.65 : 1.15,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                  />
                )}

                {/* Resistor body */}
                <rect x="68" y="25" width="34" height="12" rx="4" fill="var(--highlight)" fillOpacity="0.88" stroke="var(--border-strong)" strokeWidth="0.8" />
                <line x1="76" y1="25" x2="76" y2="37" stroke="var(--accent)" strokeWidth="2.2" />
                <line x1="83" y1="25" x2="83" y2="37" stroke="var(--text)" strokeWidth="2" />
                <line x1="90" y1="25" x2="90" y2="37" stroke="var(--star)" strokeWidth="2.2" />

                {/* 3 Glowing LEDs (PWR / TX / SIG) */}
                {[
                  { x: 132, color: 'var(--accent)', label: 'PWR', delay: 0 },
                  { x: 162, color: 'var(--star)', label: 'TX', delay: 0.25 },
                  { x: 192, color: 'var(--highlight)', label: 'IO', delay: 0.5 },
                ].map((led) => (
                  <g key={led.label}>
                    <motion.circle
                      cx={led.x}
                      cy="31"
                      r="10.5"
                      fill={led.color}
                      animate={
                        circuitMode === 'pulse'
                          ? { opacity: [0.08, 0.36, 0.08], scale: [0.9, 1.18, 0.9] }
                          : powered
                            ? { opacity: 0.26, scale: 1 }
                            : { opacity: 0, scale: 0.85 }
                      }
                      style={{ originX: `${led.x}px`, originY: '31px' }}
                      transition={
                        circuitMode === 'pulse'
                          ? { duration: 1.0, delay: led.delay, repeat: Infinity, ease: 'easeInOut' }
                          : { duration: 0.25 }
                      }
                    />
                    <motion.circle
                      cx={led.x}
                      cy="31"
                      r="5"
                      fill={powered ? led.color : 'var(--border-strong)'}
                      stroke="var(--bg)"
                      strokeWidth="1"
                      animate={
                        circuitMode === 'pulse'
                          ? { opacity: [0.35, 1, 0.35] }
                          : { opacity: powered ? 1 : 0.45 }
                      }
                      transition={
                        circuitMode === 'pulse'
                          ? { duration: 1.0, delay: led.delay, repeat: Infinity, ease: 'easeInOut' }
                          : { duration: 0.2 }
                      }
                    />
                  </g>
                ))}
              </svg>

              <div className="mt-2.5 flex flex-wrap gap-1.5 font-mono text-[9px] uppercase tracking-[0.07em] text-muted">
                {['Arduino', 'ESP32', 'Multimeter', 'Relays'].map((tool) => (
                  <span key={tool} className="rounded-md border border-line bg-surface px-2 py-0.5">
                    {tool}
                  </span>
                ))}
              </div>
            </div>
          </article>
        </Reveal>

        {/* Card 2: Hosting Campus Events — Live Stage Deck */}
        <Reveal delay={0.1}>
          <article className="group relative flex h-full flex-col justify-between gap-4 overflow-hidden rounded-2xl border border-line bg-surface p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-star-border hover:shadow-[var(--shadow-card)] sm:p-6">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-14 -left-14 h-36 w-36 rounded-full opacity-55 blur-3xl transition-opacity duration-300 group-hover:opacity-100"
              style={{ background: 'var(--star-soft)' }}
            />

            <div className="relative z-10 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <span className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-star-border bg-star-soft text-star">
                    {onAir && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-1 rounded-xl border border-star/40 motion-safe:animate-ping"
                        style={{ animationDuration: '2.6s' }}
                      />
                    )}
                    <Mic className="relative z-10 h-4.5 w-4.5" />
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold leading-tight text-ink">
                      Hosting Campus Events
                    </h3>
                    <p className="font-mono text-[9px] uppercase tracking-[0.09em] text-muted">
                      Live Stage Console · AMU
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  Translating ideas live on stage with calm pacing, warm energy, and natural crowd Q&amp;A.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setOnAir((prev) => !prev)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.09em] transition ${
                  onAir
                    ? 'border-accent-border bg-accent-soft text-accent'
                    : 'border-line-strong bg-surface-soft text-muted hover:text-ink'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    onAir ? 'bg-accent motion-safe:animate-ping' : 'bg-muted/60'
                  }`}
                />
                <span>{onAir ? 'On Air' : 'Standby'}</span>
              </button>
            </div>

            {/* Interactive Stage Equalizer Deck */}
            <div className="relative z-10 rounded-xl border border-line bg-surface-soft/90 p-3.5">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1 rounded-full border border-line bg-surface p-0.5">
                  {(['opening', 'keynote', 'qa'] as const).map((cue) => {
                    const active = stageCue === cue;
                    return (
                      <button
                        key={cue}
                        type="button"
                        onClick={() => setStageCue(cue)}
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.07em] transition ${
                          active
                            ? 'bg-ink font-semibold text-bg'
                            : 'text-muted hover:text-ink'
                        }`}
                      >
                        {STAGE_CUES[cue].label}
                      </button>
                    );
                  })}
                </div>
                <span className="font-mono text-[9px] uppercase tracking-[0.07em] text-star">
                  {onAir ? 'Mic Active' : 'Muted'}
                </span>
              </div>

              {/* 12 Dancing Equalizer Bars */}
              <div
                className="flex h-14 w-full items-end justify-between gap-1.5 px-1 pt-2"
                aria-hidden="true"
              >
                {activeCue.bars.map((bar, i) => {
                  const basePx = Math.max(8, Math.round(bar * 22));
                  const peakPx = Math.max(14, Math.round(bar * 46));
                  return (
                    <motion.span
                      key={`${stageCue}-${i}`}
                      className={`flex-1 rounded-full transition-colors ${
                        i % 3 === 0 ? 'bg-accent' : i % 3 === 1 ? 'bg-star' : 'bg-highlight'
                      }`}
                      animate={
                        onAir
                          ? { height: [`${basePx}px`, `${peakPx}px`, `${Math.round(basePx * 0.85)}px`] }
                          : { height: '6px' }
                      }
                      transition={
                        onAir
                          ? {
                              duration: 0.95 + (i % 4) * 0.22,
                              repeat: Infinity,
                              repeatType: 'mirror',
                              ease: 'easeInOut',
                            }
                          : { duration: 0.28 }
                      }
                    />
                  );
                })}
              </div>

              <p className="mt-2.5 border-t border-line pt-2 font-serif text-xs italic text-muted">
                {activeCue.note}
              </p>
            </div>
          </article>
        </Reveal>
      </div>

      {/* Click-to-zoom lightbox when real photos are wired */}
      <AnimatePresence>
        {lightboxPhoto && lightboxPhoto.src && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={lightboxPhoto.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxPhoto(null)}
            style={{ backgroundColor: 'var(--overlay)' }}
            className="fixed inset-0 z-[80] flex items-center justify-center p-4 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setLightboxPhoto(null)}
              aria-label="Close photo"
              className="fixed top-5 right-5 inline-flex h-10 w-10 items-center justify-center rounded-full border border-line-strong bg-surface text-ink hover:border-accent"
            >
              <X className="h-5 w-5" />
            </button>
            <figure
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl overflow-hidden rounded-2xl border border-line-strong bg-surface"
            >
              <img
                src={lightboxPhoto.src}
                alt={lightboxPhoto.alt}
                className="max-h-[76vh] w-full object-contain bg-bg"
              />
              <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-3 text-sm">
                <span className="font-display font-semibold text-ink">{lightboxPhoto.title}</span>
                <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted">
                  {lightboxPhoto.meta}
                </span>
              </figcaption>
            </figure>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
