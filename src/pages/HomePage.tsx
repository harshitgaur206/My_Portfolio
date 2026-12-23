import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Cpu, Eye, Layers, Sparkles } from 'lucide-react';
import { EXPERIENCE, MARQUEE_TOOLS, SITE } from '../content/site';
import { NOW_DATA } from '../content/now';
import { PROJECTS } from '../content/projects';
import { ParticleBackground } from '../components/ParticleBackground';
import { InteractiveDotMatrix } from '../components/InteractiveDotMatrix';
import { ParticlePortrait } from '../components/ParticlePortrait';
import { ToolMarquee } from '../components/ToolMarquee';
import { AboutShowcase } from '../components/AboutShowcase';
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
  { id: 'snapshot', code: '04', label: 'Snapshot' },
  { id: 'workflow', code: '05', label: 'Workflow' },
  { id: 'now', code: '06', label: 'Now' },
];

const WORKFLOW_STEPS = [
  {
    icon: Eye,
    num: '01',
    title: 'Sense',
    text: 'Start with real signals — camera streams, satellite rasters, or noisy IMU data — and check capture quality before writing a model.',
  },
  {
    icon: Sparkles,
    num: '02',
    title: 'Model',
    text: 'Train lightweight baselines first under honest splits (site-and-time blocking, real ID tracking) before reaching for heavier architectures.',
  },
  {
    icon: Layers,
    num: '03',
    title: 'Build',
    text: 'Wrap the model or firmware in clean interfaces: FastAPI streams, Next.js dashboards, SocketIO bridges, or Arduino control loops.',
  },
  {
    icon: CheckCircle2,
    num: '04',
    title: 'Validate',
    text: 'Stress-test the boring failure modes — dropped streams, duplicate IDs, glare, battery sag — and document only what was actually measured.',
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

  const featuredProjects = PROJECTS.filter((p) => p.featured).sort((a, b) => a.order - b.order);

  return (
    <>
      {/* Right-edge vertical section navigation rail (desktop) */}
      <SectionRail sections={HOME_SECTIONS} />

      {/* 1. Reference-inspired Full-screen Hero */}
      <section
        id="intro"
        className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-bg"
        style={{
          backgroundImage: 'radial-gradient(ellipse at 72% 45%, var(--radial-a), transparent 60%)',
        }}
      >
        {/* Interactive moving dot matrix + subtle constellation overlay */}
        <InteractiveDotMatrix />
        <ParticleBackground densityScale={0.5} />

        {/* Upper hero body */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1380px] flex-1 flex-col px-4 pt-[70px] pb-3 sm:px-5 md:px-8 md:pt-[86px] md:pb-8">
          {/* Status Pill (left) + Location & Live IST Clock (right) */}
          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-4">
            <div className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-line-strong bg-surface/80 px-4 py-1.5 backdrop-blur-sm">
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-65 motion-safe:animate-ping" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
              </span>
              <span className="truncate text-xs font-medium text-ink sm:text-[13px]">
                <span className="text-muted">Now:</span> {NOW_DATA.nowShort}
              </span>
            </div>

            <p className="font-mono text-[11px] tracking-[0.04em] text-muted sm:text-xs">
              Aligarh, UP, India <span className="mx-1.5 opacity-45">·</span>{' '}
              <span className="tabular-nums text-ink">{istTime}</span> IST
            </p>
          </div>

          {/* Two-column hero centerpiece: name + tagline + bio left, particle portrait right */}
          <div className="my-auto grid items-center gap-3 py-2 sm:gap-6 sm:py-4 md:grid-cols-[minmax(0,1.08fr)_minmax(290px,0.92fr)] lg:grid-cols-[minmax(0,1.02fr)_minmax(380px,0.98fr)] lg:pr-12">
            <div className="min-w-0">
              <MultilingualGlitchName />

              {/* Bold colored positioning subtitle */}
              <p className="mt-1.5 font-display text-lg font-semibold leading-snug tracking-tight text-accent sm:mt-2 sm:text-2xl md:text-[26px] lg:text-[32px]">
                {SITE.positioning}
              </p>

              {/* Shorter concise bio on mobile, full bio on sm+ */}
              <p className="mt-2 max-w-lg text-[13.5px] leading-[1.55] text-muted sm:hidden">
                CS student at AMU building computer vision, geospatial ML, full-stack apps &amp; robotics.
              </p>
              <p className="mt-3 hidden max-w-lg text-base leading-[1.68] text-muted sm:block">
                {SITE.subline}
              </p>

              {/* Primary actions grouped naturally below bio */}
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

        {/* Bottom pinned single-line mono tool marquee (smoothly reverses on hover) */}
        <ToolMarquee tools={MARQUEE_TOOLS} />
      </section>

      {/* 2. Interactive About Me Bento Showcase */}
      <AboutShowcase />

      {/* 3. Selected Work */}
      <section id="work" className="section-space scroll-mt-16 bg-bg">
        <div className="container-star">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <SectionLabel index="03" label="Selected Work" />
                <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                  Four bright stars from the map
                </h2>
              </div>
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.08em] text-accent transition-colors hover:text-accent-hover"
              >
                <span>All {PROJECTS.length} projects &amp; sky map</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Reveal>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {featuredProjects.map((project, idx) => (
              <Reveal key={project.slug} delay={idx * 0.06}>
                <ProjectCard project={project} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Numbers Strip */}
      <section id="snapshot" className="scroll-mt-16 border-y border-line bg-bg-alt py-16 md:py-20">
        <div className="container-star">
          <Reveal>
            <SectionLabel index="04" label="At a Glance" className="mb-8" />
            <div className="grid gap-8 sm:grid-cols-3">
              <div className="border-l-2 border-star-border pl-5">
                <p className="font-display text-4xl font-bold tracking-tight text-star sm:text-5xl">
                  <AnimatedCounter value={PROJECTS.length} />
                </p>
                <p className="font-mono-label mt-2 text-ink">Projects documented</p>
                <p className="mt-1 text-sm text-muted">Computer vision, web platforms &amp; embedded robotics.</p>
              </div>

              <div className="border-l-2 border-star-border pl-5">
                <p className="font-display text-4xl font-bold tracking-tight text-star sm:text-5xl">
                  <AnimatedCounter value={EXPERIENCE.length} />
                </p>
                <p className="font-mono-label mt-2 text-ink">Internships &amp; training</p>
                <p className="mt-1 text-sm text-muted">OptiExacta Labs LLP &amp; India Space Lab.</p>
              </div>

              <div className="border-l-2 border-star-border pl-5">
                <p className="font-display text-4xl font-bold tracking-tight text-star sm:text-5xl">
                  <AnimatedCounter value={100} pad={0} suffix="+" />
                </p>
                <p className="font-mono-label mt-2 text-ink">Students mentored</p>
                <p className="mt-1 text-sm text-muted">Hands-on robotics outreach with VyomikX, AMU.</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. How I Build */}
      <section id="workflow" className="section-space scroll-mt-16 bg-bg">
        <div className="container-star">
          <Reveal>
            <SectionLabel index="05" label="How I Build" />
            <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              From raw signal to working system
            </h2>
          </Reveal>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((step, idx) => {
              const Icon = step.icon;
              return (
                <Reveal key={step.title} delay={idx * 0.05}>
                  <div className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-6 transition-all duration-200 hover:-translate-y-1 hover:border-accent-border hover:shadow-[var(--shadow-card)]">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-accent-border bg-accent-soft text-accent transition-transform duration-200 group-hover:scale-105">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-xs text-star">{step.num}</span>
                    </div>
                    <h3 className="mt-5 font-display text-xl font-semibold text-ink">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-muted">{step.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Now Panel */}
      <section id="now" className="section-space scroll-mt-16 border-t border-line bg-bg-alt">
        <div className="container-star">
          <Reveal>
            <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8 md:p-10">
              <div className="flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-end">
                <div>
                  <SectionLabel index="06" label="Now" className="mb-2" />
                  <h2 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                    Current orbit
                  </h2>
                </div>
                <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                  <Cpu className="h-3.5 w-3.5 text-star" />
                  <span>Updated {NOW_DATA.updated}</span>
                </span>
              </div>

              <div className="mt-6 grid gap-6 md:grid-cols-3">
                {NOW_DATA.items.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-line bg-surface-soft p-5 transition-colors duration-200 hover:border-accent-border"
                  >
                    <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-star">
                      {item.label}
                    </p>
                    <h3 className="mt-2 font-display text-lg font-semibold text-ink">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
