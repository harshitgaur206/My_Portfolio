import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Compass, Cpu, Download, Github, Layers, Linkedin, Sparkles } from 'lucide-react';
import { MARQUEE_TOOLS, SITE } from '../content/site';
import { NOW_DATA } from '../content/now';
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
import { ApproachOrbit } from '../components/home/ApproachOrbit';
import { ApproachAuraBg } from '../components/home/ApproachAuraBg';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const HOME_SECTIONS: RailSection[] = [
  { id: 'intro', code: '01', label: 'Intro' },
  { id: 'about', code: '02', label: 'About' },
  { id: 'work', code: '03', label: 'Work' },
  { id: 'principles', code: '04', label: 'Approach' },
  { id: 'explore', code: '05', label: 'Explore' },
];

const EXPLORE_ROUTES = [
  {
    idx: '01',
    title: 'Projects',
    meta: '6 case studies · CV, web & hardware',
    to: '/projects',
    accent: 'text-accent',
    wash: 'from-accent-soft/80 via-accent-soft/30 to-transparent',
  },
  {
    idx: '02',
    title: 'Life apart from work',
    meta: 'Night skies, Ladakh ride, globe & music',
    to: '/life',
    accent: 'text-star',
    wash: 'from-star-soft/80 via-star-soft/30 to-transparent',
  },
  {
    idx: '03',
    title: 'Resume',
    meta: 'Experience timeline, skills & PDF',
    to: '/resume',
    accent: 'text-accent',
    wash: 'from-accent-soft/75 via-accent-soft/25 to-transparent',
  },
  {
    idx: '04',
    title: 'Get in touch',
    meta: 'Internships, builds & conversations',
    to: '/contact',
    accent: 'text-star',
    wash: 'from-star-soft/75 via-star-soft/25 to-transparent',
  },
] as const;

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

  const [istTime, setIstTime] = useState<string>(() => formatISTTime());
  useEffect(() => {
    const id = window.setInterval(() => setIstTime(formatISTTime()), 15_000);
    return () => window.clearInterval(id);
  }, []);

  const featuredProjects = PROJECTS.filter((p) => p.featured)
    .sort((a, b) => a.order - b.order)
    .slice(0, 2);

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
        <div aria-hidden="true" className="hero-portrait-clear-mask pointer-events-none absolute inset-0">
          <ParticleBackground densityScale={0.5} />
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-[1380px] flex-1 flex-col px-4 pt-[62px] pb-2 sm:px-5 md:px-8 md:pt-[86px] md:pb-8">
          <div className="flex items-center justify-between gap-2 sm:flex-wrap sm:gap-4">
            <div className="inline-flex min-w-0 items-center gap-2 rounded-full border border-line-strong bg-surface/85 px-3 py-1 backdrop-blur-sm sm:gap-2.5 sm:px-4 sm:py-1.5">
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-65 motion-safe:animate-ping" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
              </span>
              <span className="truncate text-[11px] font-medium text-ink sm:hidden">
                Open to internships
              </span>
              <span className="hidden truncate text-xs font-medium text-ink sm:inline sm:text-[13px]">
                {NOW_DATA.nowShort} · Building &amp; Learning
              </span>
            </div>

            <p className="shrink-0 font-mono text-[10.5px] tracking-[0.03em] text-muted sm:text-xs">
              <span className="hidden sm:inline">Aligarh, UP, India <span className="mx-1.5 opacity-45">·</span></span>
              <span className="tabular-nums text-ink">{istTime}</span> IST
            </p>
          </div>

          <div className="my-auto grid items-center gap-3 py-3 sm:gap-6 sm:py-4 md:grid-cols-[minmax(0,1.08fr)_minmax(290px,0.92fr)] lg:grid-cols-[minmax(0,1.02fr)_minmax(380px,0.98fr)] lg:pr-12">
            <div className="min-w-0">
              <MultilingualGlitchName />

              <p className="mt-1.5 font-display text-[17px] font-semibold leading-[1.28] tracking-tight text-accent sm:mt-2 sm:text-2xl md:text-[26px] lg:text-[32px]">
                {SITE.positioning}
              </p>

              <p className="mt-1.5 max-w-lg text-[13px] leading-[1.52] text-muted sm:hidden">
                CS student at AMU building software, AI systems &amp; thoughtful web apps.
              </p>
              <p className="mt-3 hidden max-w-lg text-base leading-[1.68] text-muted sm:block">
                {SITE.subline}
              </p>

              {/* Mobile: balanced 2-column primary CTAs + single crisp social/contact row; Desktop: horizontal inline dock */}
              <div className="mt-4 flex flex-col gap-2.5 sm:mt-6 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
                <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center sm:gap-3.5">
                  <Link
                    to="/projects"
                    style={{ boxShadow: 'var(--shadow-accent)' }}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-accent px-4 py-2.5 text-[13.5px] font-semibold whitespace-nowrap text-accent-ink transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent-hover sm:gap-2 sm:px-6 sm:py-3 sm:text-sm"
                  >
                    <span className="sm:hidden">Projects</span>
                    <span className="hidden sm:inline">Explore projects</span>
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </Link>

                  <a
                    href={SITE.resumePath}
                    download={SITE.resumeFileName}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-line-strong bg-surface/85 px-4 py-2.5 text-[13.5px] font-medium whitespace-nowrap text-ink transition-colors hover:border-accent-border hover:text-accent sm:gap-2 sm:px-6 sm:py-3 sm:text-sm"
                  >
                    <Download className="h-4 w-4 shrink-0" />
                    <span>Resume</span>
                  </a>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={SITE.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Harshit Gaur on GitHub"
                    title="GitHub"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line-strong bg-surface/80 text-ink transition-colors hover:border-accent-border hover:text-accent sm:h-11 sm:w-11"
                  >
                    <Github className="h-4 w-4" />
                  </a>
                  <a
                    href={SITE.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Harshit Gaur on LinkedIn"
                    title="LinkedIn"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line-strong bg-surface/80 text-ink transition-colors hover:border-star-border hover:text-star sm:h-11 sm:w-11"
                  >
                    <Linkedin className="h-4 w-4" />
                  </a>
                  <Link
                    to="/contact"
                    className="ml-1 inline-flex min-h-[40px] items-center px-2 text-sm font-medium text-muted transition-colors hover:text-accent"
                  >
                    Contact
                  </Link>
                </div>
              </div>
            </div>

            {/* Interactive particle portrait on all viewports — generous torso framing directly on the hero field */}
            <div className="portrait-wrap animate-portrait-float relative mx-auto w-full max-w-[264px] min-[375px]:max-w-[294px] sm:max-w-[336px] md:mr-0 md:ml-auto md:max-w-[404px] lg:max-w-[464px] xl:max-w-[504px]">
              <ParticlePortrait
                src="/images/harshit-portrait-mask.jpg"
                className="aspect-[1/1.08] w-full"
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

              <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:mt-7 sm:gap-3">
                <Link
                  to="/about"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold whitespace-nowrap text-bg transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent hover:text-accent-ink"
                >
                  <span>Read my story</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>
                <Link
                  to="/life"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-line-strong bg-surface/80 px-5 py-2.5 text-sm font-medium whitespace-nowrap text-ink transition-colors hover:border-star-border hover:text-star"
                >
                  <Compass className="h-4 w-4 shrink-0" />
                  <span>Life</span>
                </Link>
              </div>
            </Reveal>

            {/* Right 6 cols: 3 sleek stacked pillar cards with scroll-triggered loading reveal */}
            <div className="flex flex-col gap-3.5 lg:col-span-6">
              {PILLARS.map((item, idx) => {
                const Icon = item.icon;
                const isStar = item.accent === 'star';
                const cardDelay = idx * 0.045;
                return (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, x: 24, scale: 0.98 }}
                    whileInView={{ opacity: 1, x: 0, scale: 1 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ duration: 0.34, delay: cardDelay, ease: [0.22, 1, 0.36, 1] }}
                    whileHover={{ x: 6 }}
                    className={`group relative flex items-start gap-3.5 overflow-hidden rounded-2xl border border-line bg-surface p-4 transition-colors sm:gap-4 sm:p-5 ${
                      isStar ? 'hover:border-star-border' : 'hover:border-accent-border'
                    }`}
                    style={{ boxShadow: 'var(--shadow-card)' }}
                  >
                    {/* One-shot diagonal glass loading sweep on scroll into view */}
                    <motion.span
                      aria-hidden="true"
                      initial={{ x: '-140%', opacity: 0 }}
                      whileInView={{ x: '260%', opacity: [0, 0.85, 0] }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{ duration: 0.62, delay: cardDelay + 0.06, ease: [0.22, 1, 0.36, 1] }}
                      className={`pointer-events-none absolute inset-y-0 left-0 w-24 -skew-x-12 bg-gradient-to-r from-transparent to-transparent ${
                        isStar ? 'via-star-soft' : 'via-accent-soft'
                      }`}
                    />

                    {/* Bottom loading progress bar drawing left → right as card lands */}
                    <motion.span
                      aria-hidden="true"
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{ duration: 0.44, delay: cardDelay + 0.05, ease: [0.22, 1, 0.36, 1] }}
                      className={`pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left ${
                        isStar
                          ? 'bg-gradient-to-r from-star/90 via-star/50 to-transparent'
                          : 'bg-gradient-to-r from-accent/90 via-accent/50 to-transparent'
                      }`}
                    />

                    <motion.span
                      initial={{ scale: 0.68, rotate: -10 }}
                      whileInView={{ scale: 1, rotate: 0 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{
                        type: 'spring',
                        stiffness: 340,
                        damping: 20,
                        delay: cardDelay + 0.04,
                      }}
                      className={`relative z-10 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-transform duration-200 group-hover:scale-105 ${
                        isStar
                          ? 'border-star-border bg-star-soft text-star'
                          : 'border-accent-border bg-accent-soft text-accent'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </motion.span>

                    <div className="relative z-10 min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-lg font-bold tracking-tight text-ink">
                          {item.title}
                        </h3>
                        <span
                          className={`font-mono text-[10px] font-semibold tracking-[0.1em] ${
                            isStar ? 'text-star/80' : 'text-accent/80'
                          }`}
                        >
                          {item.code}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted">{item.text}</p>
                    </div>
                  </motion.div>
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
                  <AnimatedCounter value={9.97} pad={0} decimals={2} durationMs={1100} />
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
                <span>View all {PROJECTS.length} projects</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Reveal>

          <div className="mt-7 grid gap-4 sm:gap-5 md:mt-10 md:grid-cols-2 md:gap-6">
            {featuredProjects.map((project, idx) => (
              <Reveal key={project.slug} delay={idx * 0.05}>
                <ProjectCard project={project} />
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.1}>
            <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-dashed border-line-strong bg-surface/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3 sm:items-center">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent/80 sm:mt-0" aria-hidden="true" />
                <p className="text-sm text-muted">
                  <strong className="font-medium text-ink">Incubating</strong> — still learning and quietly exploring
                  GeoAI, robotics, and edge computer vision.
                </p>
              </div>
              <Link
                to="/projects#incubating"
                className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.09em] text-accent transition hover:underline underline-offset-4"
              >
                <span>See what&apos;s next</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. Innovative Approach Compass Dial & Hairline Accordion */}
      <section
        id="principles"
        className="relative scroll-mt-16 overflow-x-clip border-y border-line bg-bg-alt py-12 md:py-28"
      >
        <ApproachAuraBg />
        <div className="container-star relative z-10">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <SectionLabel index="04" label="Approach" />
                <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                  How I like to work
                </h2>
              </div>
              <p className="max-w-sm text-sm text-muted sm:text-right">
                Four quiet habits I come back to on every software, AI, and hardware build.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <ApproachOrbit />
          </Reveal>
        </div>
      </section>

      {/* 5. Kinetic Editorial Index — Keep Exploring */}
      <section id="explore" className="section-space scroll-mt-16 bg-bg">
        <div className="container-star">
          <Reveal>
            <div className="mb-8 flex flex-col justify-between gap-3 sm:mb-10 sm:flex-row sm:items-end">
              <div>
                <SectionLabel index="05" label="Keep Exploring" />
                <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                  Where to go next
                </h2>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.11em] text-muted">
                Select any destination →
              </span>
            </div>
          </Reveal>

          <div className="border-b border-line">
            {EXPLORE_ROUTES.map((item, idx) => (
              <Reveal key={item.to} delay={idx * 0.05}>
                <Link
                  to={item.to}
                  className="group relative flex items-center justify-between gap-4 overflow-hidden border-t border-line px-2 py-5 transition-colors sm:px-5 sm:py-7"
                >
                  {/* Sweeping left-to-right warm wash on hover */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 origin-left scale-x-0 bg-gradient-to-r ${item.wash} transition-transform duration-400 ease-out group-hover:scale-x-100`}
                  />

                  <div className="relative z-10 flex min-w-0 items-baseline gap-4 transition-transform duration-300 group-hover:translate-x-2 sm:gap-7">
                    <span className={`font-mono text-xs font-semibold tabular-nums ${item.accent}`}>
                      {item.idx}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display text-2xl font-bold tracking-tight text-ink transition-colors group-hover:text-ink sm:text-4xl">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs text-muted sm:text-sm">{item.meta}</p>
                    </div>
                  </div>

                  <span className="relative z-10 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line-strong bg-surface/85 text-muted transition-all duration-300 group-hover:rotate-12 group-hover:border-accent-border group-hover:bg-accent group-hover:text-accent-ink sm:h-12 sm:w-12">
                    <ArrowUpRight className="h-4 w-4 sm:h-5 sm:w-5" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
