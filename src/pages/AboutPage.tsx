import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SectionLabel } from '../components/SectionLabel';
import { Reveal } from '../components/Reveal';
import { SubtleGlyphMatrix } from '../components/SubtleGlyphMatrix';
import { Interactive3DOrb } from '../components/Interactive3DOrb';
import { ExperienceShowcase } from '../components/ExperienceShowcase';
import { EducationShowcase } from '../components/EducationShowcase';
import { CommunityHighlight } from '../components/CommunityHighlight';
import { BeyondCodeShowcase } from '../components/BeyondCodeShowcase';
import { SquareScanCursor } from '../components/SquareScanCursor';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function AboutPage() {
  useDocumentTitle('About — Harshit Gaur', 'Background, path through AMU, internships, and timeline of Harshit Gaur.');

  const [orbUnlocked, setOrbUnlocked] = useState(false);

  return (
    <div className="bg-bg pb-20">
      <SquareScanCursor />
      {/* Intro band fitted cleanly within one viewport with cursor-interactive multilingual glyph matrix */}
      <section className="relative flex items-center overflow-hidden border-b border-line pt-20 pb-8 md:pt-24 md:pb-12 lg:min-h-[100svh] lg:pt-[84px] lg:pb-10">
        <SubtleGlyphMatrix />
        {/* Soft top/bottom fade melts matrix cleanly into the page */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-bg to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-bg to-transparent"
        />

        <div className="container-star relative z-10 w-full">
          <SectionLabel index="01" label="About" className="mb-2.5" />
          <div className="border-b border-line pb-4">
            <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl md:text-[46px]">
              The builder behind the systems.
            </h1>
            <div className="mt-3 h-[2px] w-16 rounded-full bg-accent" aria-hidden="true" />
          </div>

          <div className="mt-4 grid items-center gap-5 sm:mt-5 sm:gap-8 md:grid-cols-[minmax(260px,340px)_1fr] md:gap-10 lg:grid-cols-[400px_1fr] lg:gap-12">
            <Reveal>
              <div className="mx-auto flex w-full max-w-[390px] flex-col items-center">
                {/* Floating 3D astrolabe sized compactly on mobile so bio stays visible above the fold */}
                <Interactive3DOrb
                  className="w-full max-w-[196px] min-[375px]:max-w-[220px] md:max-w-[340px] lg:max-w-[380px]"
                  onUnlockChange={setOrbUnlocked}
                />

                <p className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.11em] text-muted sm:mt-1 sm:text-[10px]">
                  {orbUnlocked ? 'Tap outside to re-lock' : 'Tap orb to reveal portrait'}
                </p>

                <Link
                  to="/life"
                  style={{ boxShadow: '0 10px 26px -12px rgba(0, 0, 0, 0.35)' }}
                  className="group/life relative mt-3.5 inline-flex min-h-[42px] items-center gap-2.5 overflow-hidden rounded-full border border-accent-border/60 bg-ink py-1 pr-1 pl-4 text-bg transition-all duration-200 hover:-translate-y-0.5 hover:border-accent sm:mt-5 sm:min-h-[44px] sm:gap-3 sm:py-1.5 sm:pr-1.5 sm:pl-5"
                >
                  {/* Subtle light sheen sweep on hover */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-accent/25 to-transparent transition-transform duration-500 group-hover/life:translate-x-full"
                  />

                  <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-75 motion-safe:animate-ping" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
                  </span>

                  <span className="relative font-mono text-[11px] font-semibold uppercase tracking-[0.09em]">
                    Life apart from work
                  </span>

                  <span
                    aria-hidden="true"
                    className="relative flex h-8 w-8 items-center justify-center rounded-full bg-accent text-accent-ink transition-transform duration-200 group-hover/life:translate-x-0.5"
                  >
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/life:translate-x-0.5" />
                  </span>
                </Link>
              </div>
            </Reveal>

          <Reveal delay={0.08}>
            <div className="max-w-xl space-y-6">
              <p className="text-lg leading-[1.65] font-medium text-ink sm:text-[19px]">
                2nd-year B.Tech CSE student at <span className="text-accent">ZHCET, AMU</span> and{' '}
                <span className="text-star">9.97 CGPA</span> Diploma topper. I build software, AI systems,
                full-stack applications, and hardware meant for the real world.
              </p>

              <dl className="divide-y divide-line border-y border-line">
                <div className="grid gap-1 py-3.5 sm:grid-cols-[112px_1fr] sm:items-baseline sm:gap-4">
                  <dt className="font-mono text-[10.5px] uppercase tracking-[0.09em] text-star">Building</dt>
                  <dd className="text-sm text-ink/90">
                    Useful web apps, practical AI experiments &amp; hands-on hardware prototypes
                  </dd>
                </div>
                <div className="grid gap-1 py-3.5 sm:grid-cols-[112px_1fr] sm:items-baseline sm:gap-4">
                  <dt className="font-mono text-[10.5px] uppercase tracking-[0.09em] text-star">Exploring</dt>
                  <dd className="text-sm text-ink/90">
                    Applied machine learning, clean software design &amp; real-world systems
                  </dd>
                </div>
                <div className="grid gap-1 py-3.5 sm:grid-cols-[112px_1fr] sm:items-baseline sm:gap-4">
                  <dt className="font-mono text-[10.5px] uppercase tracking-[0.09em] text-star">Open to</dt>
                  <dd className="text-sm text-ink/90">
                    Collaborative projects, tech opportunities &amp; thoughtful conversations
                  </dd>
                </div>
              </dl>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  to="/projects"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-ink px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-bg transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent hover:text-accent-ink"
                >
                  <span>View my projects</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/resume"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border-2 border-ink/75 bg-transparent px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-ink transition-all duration-200 hover:-translate-y-0.5 hover:bg-ink hover:text-bg"
                >
                  <span>Open resume PDF</span>
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
        </div>
      </section>

      <div className="container-star">
        {/* Experience — Editorial Numeral Switcher Theme */}
        <ExperienceShowcase />

        {/* Education — Interactive Score Ring & Milestone Rail */}
        <EducationShowcase />

        {/* Campus & Community Highlight (VyomikX featured #1) */}
        <CommunityHighlight />

        {/* Beyond code — interactive off-duty signal board */}
        <BeyondCodeShowcase />
      </div>
    </div>
  );
}
