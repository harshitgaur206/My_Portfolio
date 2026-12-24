import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Compass, Cpu, Layers, Sparkles } from 'lucide-react';
import { MARQUEE_TOOLS, SITE } from '../content/site';
import { PROJECTS } from '../content/projects';
import { ParticleBackground } from '../components/ParticleBackground';
import { InteractiveDotMatrix } from '../components/InteractiveDotMatrix';
import { ParticlePortrait } from '../components/ParticlePortrait';
import { ToolMarquee } from '../components/ToolMarquee';
import { MultilingualGlitchName } from '../components/MultilingualGlitchName';
import { SectionRail, RailSection } from '../components/SectionRail';
import { SectionLabel } from '../components/SectionLabel';
import { Reveal } from '../components/Reveal';
import { ProjectCard } from '../components/ProjectCard';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const HOME_SECTIONS: RailSection[] = [
  { id: 'intro', code: '01', label: 'Intro' },
  { id: 'about', code: '02', label: 'About' },
  { id: 'work', code: '03', label: 'Work' },
  { id: 'principles', code: '04', label: 'Approach' },
  { id: 'explore', code: '05', label: 'Explore' },
];

const PILLARS = [
  {
    icon: Layers,
    code: '01',
    title: 'Software & Web',
    text: 'Clean interfaces, reliable APIs, and full-stack tools built to stay fast and easy to use.',
    accent: 'accent' as const,
  },
  {
    icon: Sparkles,
    code: '02',
    title: 'Applied AI',
    text: 'Practical machine learning workflows focused on clarity, honest testing, and real utility.',
    accent: 'star' as const,
  },
  {
    icon: Cpu,
    code: '03',
    title: 'Hardware & Tinkering',
    text: 'Microcontrollers, sensors, and weekend prototypes that bring code into the physical world.',
    accent: 'accent' as const,
  },
] as const;

const PRINCIPLES = [
  {
    num: '01',
    title: 'Observe',
    tagline: 'Listen before building',
    text: 'Understand the real problem and the people around it before opening a blank editor.',
    note: 'Clarity starts with watching quietly and asking the right simple questions.',
  },
  {
    num: '02',
    title: 'Simplify',
    tagline: 'Cut the noise early',
    text: 'Start with the smallest clear shape. Complexity is easy to add later; clarity rarely is.',
    note: 'Every line removed is one less thing that can confuse someone later.',
  },
  {
    num: '03',
    title: 'Build',
    tagline: 'Care about the craft',
    text: 'Ship thoughtful details — responsive layouts, steady performance, and clean readable code.',
    note: 'Good software feels effortless even when a lot of thought sits underneath.',
  },
  {
    num: '04',
    title: 'Refine',
    tagline: 'Improve quietly',
    text: 'Test the quiet edge cases, listen honestly, and keep improving one iteration at a time.',
    note: 'The difference between fine and memorable usually lives in the last 10%.',
  },
] as const;

function formatISTTime(): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '--:--';
  }
}

export function HomePage() {
  useDocumentTitle('Harshit Gaur — Systems that see, sense, and predict', SITE.subline);

  const [activeStep, setActiveStep] = useState(0);
  const [istTime, setIstTime] = useState<string>(() => formatISTTime());
  useEffect(() => {
    const id = window.setInterval(() => setIstTime(formatISTTime()), 15_000);
    return () => window.clearInterval(id);
  }, []);

  const featuredProjects = PROJECTS.filter((p) => p.featured)
    .sort((a, b) => a.order - b.order)
    .slice(0, 2);
  const currentPrinciple = PRINCIPLES[activeStep];

  return (
    <>
      {/* Right-edge vertical section navigation rail (desktop) */}
      <SectionRail sections={HOME_SECTIONS} />

      {/* 1. Full-screen Hero (preserved as-is) */}
      <section
        id="intro"
        className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-bg"
        style={{
          backgroundImage: 'radial-gradient(ellipse at 72% 45%, var(--radial-a), transparent 60%)',
        }}
      >
        <InteractiveDotMatrix />
        <ParticleBackground densityScale={0.5} />

        <div className="relative z-10 mx-auto flex w-full max-w-[1380px] flex-1 flex-col px-4 pt-[70px] pb-3 sm:px-5 md:px-8 md:pt-[86px] md:pb-8">
          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-4">
            <div className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-line-strong bg-surface/80 px-4 py-1.5 backdrop-blur-sm">
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-65 motion-safe:animate-ping" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
              </span>
              <span className="truncate text-xs font-medium text-ink sm:text-[13px]">
                Building · Learning · Exploring
              </span>
            </div>

            <p className="font-mono text-[11px] tracking-[0.04em] text-muted sm:text-xs">
              Aligarh, UP, India <span className="mx-1.5 opacity-45">·</span>{' '}
              <span className="tabular-nums text-ink">{istTime}</span> IST
            </p>
          </div>

          <div className="my-auto grid items-center gap-3 py-2 sm:gap-6 sm:py-4 md:grid-cols-[minmax(0,1.08fr)_minmax(290px,0.92fr)] lg:grid-cols-[minmax(0,1.02fr)_minmax(380px,0.98fr)] lg:pr-12">
            <div className="min-w-0">
              <MultilingualGlitchName />

              <p className="mt-1.5 font-display text-lg font-semibold leading-snug tracking-tight text-accent sm:mt-2 sm:text-2xl md:text-[26px] lg:text-[32px]">
                {SITE.positioning}
              </p>

              <p className="mt-2 max-w-lg text-[13.5px] leading-[1.55] text-muted sm:hidden">
                CS student at AMU building software, AI systems &amp; thoughtful web apps.
              </p>
              <p className="mt-3 hidden max-w-lg text-base leading-[1.68] text-muted sm:block">
                {SITE.subline}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2.5 sm:mt-6 sm:gap-4">
                <Link
                  to="/projects"
                  style={{ boxShadow: 'var(--shadow-accent)' }}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-accent px-5 py-2 text-sm font-semibold text-accent-ink transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent-hover sm:min-h-[44px] sm:px-6 sm:py-3"
                >
                  <span>View my work</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link
                  to="/contact"
                  className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-line-strong bg-surface/70 px-5 py-2 text-sm font-medium text-ink transition-colors hover:border-accent-border hover:text-accent sm:min-h-[44px] sm:px-6 sm:py-3"
                >
                  Contact me
                </Link>

                <Link
                  to="/resume"
                  className="hidden px-2 py-2 text-sm font-medium text-muted transition-colors hover:text-ink sm:inline-flex"
                >
                  Resume
                </Link>
              </div>
            </div>

            <div className="portrait-wrap animate-portrait-float mx-auto w-full max-w-[295px] sm:max-w-[330px] md:mr-0 md:ml-auto md:max-w-[400px] lg:max-w-[460px] xl:max-w-[500px]">
              <ParticlePortrait
                src="/images/harshit-portrait-mask.jpg"
                className="aspect-[1/1.02] w-full"
              />
            </div>
          </div>
        </div>

        <ToolMarquee tools={MARQUEE_TOOLS} />
      </section>

      {/* 2. Remade Editorial About & Core Pillars (replaces "Pick a lens") */}
      <section id="about" className="section-space scroll-mt-16 border-t border-line bg-bg-alt/70">
        <div className="container-star">
          <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left 6 cols: calm human statement */}
            <Reveal className="lg:col-span-6">
              <SectionLabel index="02" label="About" />
              <h2 className="font-display text-3xl font-bold leading-[1.12] tracking-tight text-ink sm:text-4xl lg:text-[42px]">
                Building things that feel{' '}
                <span className="text-accent">calm, thoughtful,</span> and genuinely useful.
              </h2>
              <p className="mt-5 max-w-lg text-sm leading-[1.8] text-muted sm:text-base">
                I&apos;m a second-year Computer Science student at ZHCET, AMU who enjoys moving across software,
                practical AI, and physical prototypes — keeping design quiet and engineering dependable.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-2.5 sm:gap-3">
                <Link
                  to="/about"
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-ink px-5 py-2 text-sm font-semibold text-bg transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent hover:text-accent-ink sm:flex-initial"
                >
                  <span>Read my story</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/life"
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full border border-line-strong bg-surface/75 px-5 py-2 text-sm font-medium text-ink transition-colors hover:border-star-border hover:text-star sm:flex-initial"
                >
                  <Compass className="h-4 w-4" />
                  <span>Life</span>
                </Link>
              </div>
            </Reveal>

            {/* Right 6 cols: 3 sleek stacked pillar cards */}
            <div className="flex flex-col gap-3.5 lg:col-span-6">
              {PILLARS.map((item, idx) => {
                const Icon = item.icon;
                const isStar = item.accent === 'star';
                return (
                  <Reveal key={item.title} delay={idx * 0.06}>
                    <motion.div
                      whileHover={{ x: 6 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="group flex items-start gap-4 rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-accent-border"
                      style={{ boxShadow: 'var(--shadow-card)' }}
                    >
                      <span
                        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                          isStar
                            ? 'border-star-border bg-star-soft text-star'
                            : 'border-accent-border bg-accent-soft text-accent'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-display text-lg font-bold tracking-tight text-ink">
                            {item.title}
                          </h3>
                          <span className="font-mono text-[10px] tracking-[0.1em] text-muted">
                            {item.code}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm leading-relaxed text-muted">{item.text}</p>
                      </div>
                    </motion.div>
                  </Reveal>
                );
              })}
            </div>
          </div>

          {/* Minimal hairline snapshot row — 3 crisp columns even on mobile */}
          <Reveal delay={0.12}>
            <div className="mt-10 grid grid-cols-3 gap-3 border-t border-line pt-8 text-center sm:mt-14 sm:gap-6 sm:pt-10 sm:text-left">
              <div>
                <p className="font-display text-2xl font-bold tracking-tight text-ink sm:text-4xl">
                  <AnimatedCounter value={PROJECTS.length} pad={0} />
                </p>
                <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.06em] text-star sm:text-[10.5px] sm:tracking-[0.09em]">
                  Projects
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold tracking-tight text-ink sm:text-4xl">
                  <AnimatedCounter value={100} pad={0} suffix="+" />
                </p>
                <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.06em] text-accent sm:text-[10.5px] sm:tracking-[0.09em]">
                  Mentored
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold tracking-tight text-ink sm:text-4xl">
                  9.97
                </p>
                <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.06em] text-star sm:text-[10.5px] sm:tracking-[0.09em]">
                  Diploma CGPA
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. Selected Work */}
      <section id="work" className="section-space scroll-mt-16 bg-bg">
        <div className="container-star">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <SectionLabel index="03" label="Selected Work" />
                <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                  A few things I&apos;ve been building
                </h2>
              </div>
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.08em] text-accent transition-colors hover:text-accent-hover"
              >
                <span>View all projects</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {featuredProjects.map((project, idx) => (
              <Reveal key={project.slug} delay={idx * 0.05}>
                <ProjectCard project={project} />
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.1}>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-accent-border/70 bg-surface/55 px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-65 motion-safe:animate-ping" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
                </span>
                <p className="text-sm text-muted">
                  <strong className="font-semibold text-ink">Incubating</strong> — a lot more projects and experiments are coming soon.
                </p>
              </div>
              <Link
                to="/projects"
                className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.09em] text-accent transition hover:underline underline-offset-4"
              >
                <span>See all</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. Interactive Approach Stepper */}
      <section id="principles" className="scroll-mt-16 border-y border-line bg-bg-alt/60 py-16 md:py-24">
        <div className="container-star">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <SectionLabel index="04" label="Approach" />
                <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                  How I like to work
                </h2>
              </div>
              <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-muted tabular-nums">
                Step {currentPrinciple.num} / 0{PRINCIPLES.length}
              </span>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="mt-10">
              {/* Interactive clickable step bar with gliding active line */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
                {PRINCIPLES.map((step, idx) => {
                  const active = idx === activeStep;
                  return (
                    <button
                      key={step.title}
                      type="button"
                      onClick={() => setActiveStep(idx)}
                      className={`group relative overflow-hidden rounded-2xl border p-3.5 text-left transition-all duration-200 sm:p-4 ${
                        active
                          ? 'border-accent bg-surface shadow-[var(--shadow-card)]'
                          : 'border-line bg-surface/55 hover:border-line-strong hover:bg-surface/85'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute inset-x-0 bottom-0 h-[2.5px] transition-all duration-300 ${
                          active ? 'bg-accent' : idx < activeStep ? 'bg-star/55' : 'bg-transparent'
                        }`}
                      />
                      <span
                        className={`font-mono text-[10px] tracking-[0.1em] transition-colors ${
                          active ? 'text-accent' : 'text-muted group-hover:text-star'
                        }`}
                      >
                        {step.num}
                      </span>
                      <p className="mt-1 font-display text-[15px] font-bold text-ink sm:mt-1.5 sm:text-lg">
                        {step.title}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-muted sm:text-xs">{step.tagline}</p>
                    </button>
                  );
                })}
              </div>

              {/* Active Principle Spotlight Panel */}
              <div
                style={{ boxShadow: 'var(--shadow-card)' }}
                className="relative mt-4 overflow-hidden rounded-[22px] border border-line-strong bg-surface p-5 sm:mt-5 sm:rounded-[24px] sm:p-8"
              >
                {/* Thin live progress track */}
                <div className="mb-6 h-[2px] w-full overflow-hidden rounded-full bg-line">
                  <motion.div
                    animate={{ width: `${((activeStep + 1) / PRINCIPLES.length) * 100}%` }}
                    transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full bg-gradient-to-r from-star to-accent"
                  />
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentPrinciple.num}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                    className="grid items-end gap-6 md:grid-cols-12"
                  >
                    <div className="md:col-span-8">
                      <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-accent">
                        {currentPrinciple.num} · {currentPrinciple.tagline}
                      </span>
                      <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                        {currentPrinciple.title}
                      </h3>
                      <p className="mt-3 max-w-2xl text-base leading-[1.75] text-muted">
                        {currentPrinciple.text}
                      </p>
                      <p className="mt-3 border-l-2 border-star/70 pl-4 font-serif text-[15px] italic text-ink/85">
                        {currentPrinciple.note}
                      </p>
                    </div>

                    <div className="flex items-center justify-start md:col-span-4 md:justify-end">
                      <button
                        type="button"
                        onClick={() => setActiveStep((prev) => (prev + 1) % PRINCIPLES.length)}
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-accent-border bg-accent-soft px-5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-accent transition hover:bg-accent hover:text-accent-ink sm:w-auto"
                      >
                        <span>{activeStep === PRINCIPLES.length - 1 ? 'Start over' : 'Next step'}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. Asymmetric Bento Closing Portals */}
      <section id="explore" className="section-space scroll-mt-16 bg-bg">
        <div className="container-star">
          <Reveal>
            <SectionLabel index="05" label="Keep Exploring" className="mb-6" />
          </Reveal>

          <div className="grid gap-5 lg:grid-cols-12">
            {/* Left 7 Cols: Projects Constellation Portal */}
            <Reveal className="lg:col-span-7">
              <Link
                to="/projects"
                style={{ boxShadow: 'var(--shadow-card)' }}
                className="group relative flex h-full min-h-[200px] flex-col justify-between overflow-hidden rounded-[24px] border border-line-strong bg-surface p-6 transition-all duration-300 hover:-translate-y-1 hover:border-accent-border sm:min-h-[250px] sm:rounded-[28px] sm:p-9"
              >
                <div aria-hidden="true" className="blueprint-grid pointer-events-none absolute inset-0 opacity-45" />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full opacity-60 blur-3xl transition-opacity duration-300 group-hover:opacity-100"
                  style={{ background: 'var(--accent-soft)' }}
                />

                {/* Subtle decorative constellation dots */}
                <svg
                  viewBox="0 0 180 120"
                  aria-hidden="true"
                  className="pointer-events-none absolute right-6 bottom-6 hidden h-28 w-44 opacity-50 transition-opacity duration-300 group-hover:opacity-90 sm:block"
                >
                  <path
                    d="M24 88 L68 54 L112 72 L156 26"
                    fill="none"
                    stroke="var(--accent-border)"
                    strokeWidth="1.2"
                    strokeDasharray="3 5"
                  />
                  <circle cx="24" cy="88" r="3.2" fill="var(--star)" />
                  <circle cx="68" cy="54" r="4" fill="var(--accent)" />
                  <circle cx="112" cy="72" r="3" fill="var(--star)" />
                  <circle cx="156" cy="26" r="4.5" fill="var(--accent)" />
                </svg>

                <div className="relative z-10 flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 rounded-full border border-accent-border bg-accent-soft px-3 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-accent">
                    <Layers className="h-3 w-3" />
                    <span>Work &amp; Builds</span>
                  </span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-line-strong bg-surface-soft text-muted transition-all duration-200 group-hover:border-accent group-hover:bg-accent group-hover:text-accent-ink">
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>

                <div className="relative z-10 mt-10 max-w-md">
                  <h3 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-[34px]">
                    Explore all projects
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted">
                    Walk through the full archive, architecture diagrams, and interactive constellation map.
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.09em] text-accent">
                    <span>Open projects</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </Reveal>

            {/* Right 5 Cols: Life Apart From Work Orbital Portal */}
            <Reveal delay={0.08} className="lg:col-span-5">
              <Link
                to="/life"
                style={{ boxShadow: 'var(--shadow-card)' }}
                className="group relative flex h-full min-h-[200px] flex-col justify-between overflow-hidden rounded-[24px] border border-line-strong bg-surface p-6 transition-all duration-300 hover:-translate-y-1 hover:border-star-border sm:min-h-[250px] sm:rounded-[28px] sm:p-9"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full opacity-60 blur-3xl transition-opacity duration-300 group-hover:opacity-100"
                  style={{ background: 'var(--star-soft)' }}
                />

                {/* Tilted mini orbital ring graphic */}
                <svg
                  viewBox="0 0 140 140"
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-3 -right-4 h-24 w-24 opacity-50 transition-transform duration-700 group-hover:rotate-12 group-hover:opacity-90 sm:-top-4 sm:-right-6 sm:h-36 sm:w-36 sm:opacity-55"
                >
                  <ellipse
                    cx="70"
                    cy="70"
                    rx="54"
                    ry="24"
                    fill="none"
                    stroke="var(--star-border)"
                    strokeWidth="1.2"
                    transform="rotate(-28 70 70)"
                  />
                  <ellipse
                    cx="70"
                    cy="70"
                    rx="42"
                    ry="16"
                    fill="none"
                    stroke="var(--accent-border)"
                    strokeWidth="1"
                    strokeDasharray="3 5"
                    transform="rotate(36 70 70)"
                  />
                  <circle cx="70" cy="70" r="4" fill="var(--accent)" />
                  <circle cx="116" cy="48" r="2.8" fill="var(--star)" />
                </svg>

                <div className="relative z-10 flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 rounded-full border border-star-border bg-star-soft px-3 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-star">
                    <Compass className="h-3 w-3" />
                    <span>Beyond Code</span>
                  </span>
                </div>

                <div className="relative z-10 mt-10">
                  <h3 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-[30px]">
                    Life apart from work
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted">
                    Night skies, travel wishlist, Ladakh passes, quiet notes, poetry, and music.
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.09em] text-star">
                    <span>Enter orbit</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
