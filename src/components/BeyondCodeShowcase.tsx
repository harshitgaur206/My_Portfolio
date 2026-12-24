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

const STAGE_BARS = [0.45, 0.85, 0.62, 0.96, 0.54, 0.78, 0.4];

export function BeyondCodeShowcase() {
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [lightboxPhoto, setLightboxPhoto] = useState<MentoringPhoto | null>(null);
  const [tuned, setTuned] = useState(true);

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

      {/* Secondary Row: Compact Breadboards & Campus Stage Hosting cards */}
      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <Reveal delay={0.08}>
          <article className="group flex h-full flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-accent-border hover:shadow-[var(--shadow-card)] sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-accent-border bg-accent-soft text-accent">
                    <Cpu className="h-4 w-4" />
                  </span>
                  <h3 className="font-display text-lg font-bold text-ink">
                    Breadboards &amp; Soldering
                  </h3>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-muted">
                  From jumper-wire chaos to calm, steady circuits — I learn fastest when real hardware talks back on the workbench.
                </p>
              </div>
              <span
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.09em] ${
                  tuned
                    ? 'border-accent-border bg-accent-soft text-accent'
                    : 'border-star-border bg-star-soft text-star'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    tuned ? 'bg-accent' : 'bg-star motion-safe:animate-ping'
                  }`}
                />
                <span>{tuned ? 'Locked' : 'Noise'}</span>
              </span>
            </div>

            {/* Interactive Mini Oscilloscope (visible on mobile & desktop!) */}
            <div className="rounded-xl border border-line bg-surface-soft/90 p-3">
              <div className="mb-1.5 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.08em] text-muted">
                <span>Workbench Scope · Ch1</span>
                <button
                  type="button"
                  onClick={() => setTuned((prev) => !prev)}
                  className="rounded-full border border-line-strong bg-surface px-2.5 py-0.5 text-[9px] font-semibold text-ink transition hover:border-accent hover:text-accent"
                >
                  {tuned ? 'Show Raw Signal' : 'Apply PID Tune'}
                </button>
              </div>
              <svg viewBox="0 0 240 52" className="h-12 w-full overflow-visible" aria-hidden="true">
                {/* Scope grid lines */}
                {[13, 26, 39].map((y) => (
                  <line key={y} x1="0" y1={y} x2="240" y2={y} stroke="var(--border)" strokeWidth="0.8" strokeDasharray="3 5" />
                ))}
                {[60, 120, 180].map((x) => (
                  <line key={x} x1={x} y1="0" x2={x} y2="52" stroke="var(--border)" strokeWidth="0.6" strokeDasharray="2 6" />
                ))}
                {/* Target setpoint line */}
                <line x1="0" y1="26" x2="240" y2="26" stroke="var(--border-strong)" strokeWidth="1" strokeDasharray="6 4" />
                {/* Animated glowing PID / raw oscillating waveform */}
                <motion.path
                  fill="none"
                  stroke={tuned ? 'var(--accent)' : 'var(--star)'}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  animate={{
                    d: tuned
                      ? 'M 0 46 C 24 46, 32 10, 58 20 C 78 28, 100 24, 136 26 L 240 26'
                      : 'M 0 44 Q 16 4, 32 44 T 64 42 T 96 10 T 128 40 T 160 12 T 192 38 T 224 14 L 240 28',
                  }}
                />
                {/* Soft moving signal scan dot */}
                <motion.circle
                  r="3.2"
                  cy={tuned ? 26 : 24}
                  fill={tuned ? 'var(--accent)' : 'var(--star)'}
                  animate={{ cx: [4, 236] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: 'linear' }}
                />
              </svg>
              <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[9px] uppercase tracking-[0.07em] text-muted">
                <span className="rounded-md border border-line bg-surface px-2 py-0.5">Arduino</span>
                <span className="rounded-md border border-line bg-surface px-2 py-0.5">ESP32</span>
                <span className="rounded-md border border-line bg-surface px-2 py-0.5">Multimeter</span>
                <span className="rounded-md border border-line bg-surface px-2 py-0.5">Relays</span>
              </div>
            </div>
          </article>
        </Reveal>

        <Reveal delay={0.1}>
          <article className="flex h-full items-center justify-between gap-5 rounded-2xl border border-line bg-surface p-5 transition-colors duration-200 hover:border-accent-border sm:p-6">
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <Mic className="h-4 w-4 shrink-0 text-accent" />
                <h3 className="font-display text-lg font-semibold text-ink">
                  Hosting Campus Events
                </h3>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                Translating technical ideas live on stage at AMU with clear pacing and calm Q&amp;A.
              </p>
              <p className="mt-3 font-mono text-[9.5px] uppercase tracking-[0.08em] text-star">
                Live · AMU Stage
              </p>
            </div>

            <div
              className="hidden h-14 w-32 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-line bg-surface-soft px-3 sm:flex"
              aria-hidden="true"
            >
              {STAGE_BARS.map((h, i) => (
                <motion.span
                  key={i}
                  className={`w-1.5 rounded-full ${i % 2 === 0 ? 'bg-accent' : 'bg-star'}`}
                  animate={{
                    height: [`${Math.round(h * 14)}px`, `${Math.round(h * 34)}px`, `${Math.round(h * 16)}px`],
                  }}
                  transition={{
                    duration: 1.4 + i * 0.14,
                    repeat: Infinity,
                    repeatType: 'mirror',
                    ease: 'easeInOut',
                  }}
                  style={{ height: `${Math.round(h * 22)}px` }}
                />
              ))}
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
