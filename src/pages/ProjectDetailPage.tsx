import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ExternalLink, Github, Maximize2, X } from 'lucide-react';
import { PROJECTS } from '../content/projects';
import { ProjectCover } from '../components/ProjectCover';
import { ProjectDiagram } from '../components/ProjectDiagram';
import { StatusBadge } from '../components/StatusBadge';
import { NotFoundPage } from './NotFoundPage';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const TOC_ITEMS = [
  { id: 'problem', label: 'Problem' },
  { id: 'approach', label: 'Approach' },
  { id: 'build-details', label: 'Build details' },
  { id: 'results', label: 'Results' },
  { id: 'challenges', label: 'Challenges' },
  { id: 'learned', label: 'What I learned' },
  { id: 'next-steps', label: 'Next steps' },
] as const;

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const sorted = [...PROJECTS].sort((a, b) => a.order - b.order);
  const currentIndex = sorted.findIndex((p) => p.slug === slug);
  const project = currentIndex >= 0 ? sorted[currentIndex] : null;
  const nextProject = currentIndex >= 0 ? sorted[(currentIndex + 1) % sorted.length] : null;

  const [activeSection, setActiveSection] = useState<string>('problem');
  const [zoomOpen, setZoomOpen] = useState(false);
  const expandBtnRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useDocumentTitle(
    project ? `${project.shortTitle} — Case Study | Harshit Gaur` : 'Case Study Not Found — Harshit Gaur',
    project?.summary
  );

  useEffect(() => {
    if (!project) return;
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible?.target.id) {
          setActiveSection(visible.target.id);
        }
      },
      { rootMargin: '-25% 0px -60% 0px' }
    );
    TOC_ITEMS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [project]);

  useEffect(() => {
    if (!zoomOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => closeBtnRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setZoomOpen(false);
        expandBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [zoomOpen]);

  if (!project) {
    return <NotFoundPage />;
  }

  return (
    <div className="bg-bg pt-24 pb-20 sm:pb-24 md:pt-36">
      <article className="container-star">
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.08em] text-muted transition-colors hover:text-accent"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to projects</span>
        </Link>

        <header className="mt-7 max-w-4xl">
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge label={project.status} />
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
              {project.timeframe}
            </span>
          </div>

          <h1 className="mt-4 font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl md:text-5xl">
            {project.title}
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-[1.7] text-muted sm:text-lg">
            {project.summary}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 border-y border-line py-4 text-sm">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">Role</span>
              <p className="text-ink">{project.role}</p>
            </div>
            <div className="flex flex-wrap gap-1.5 sm:ml-auto">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-line-strong bg-surface px-3 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-accent"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {(project.links.github || project.links.demo) && (
            <div className="mt-6 flex flex-wrap gap-3">
              {project.links.demo && (
                <a
                  href={project.links.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
                >
                  <ExternalLink className="h-4 w-4" />
                  <span>Visit live site</span>
                </a>
              )}
              {project.links.github && (
                <a
                  href={project.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-accent-border px-5 py-2.5 text-sm font-medium text-accent transition-colors hover:bg-accent-soft"
                >
                  <Github className="h-4 w-4" />
                  <span>Source on GitHub</span>
                </a>
              )}
            </div>
          )}
        </header>

        <div className="mt-10">
          <button
            ref={expandBtnRef}
            type="button"
            onClick={() => setZoomOpen(true)}
            aria-label="Expand project architecture visual"
            className="group relative block w-full overflow-hidden rounded-2xl border border-line-strong bg-surface text-left transition-colors hover:border-accent-border"
          >
            <div className="aspect-[16/9] w-full">
              <ProjectCover kind={project.diagram} variant="hero" className="h-full w-full" />
            </div>
            <span className="absolute right-4 bottom-4 inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface/90 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ink backdrop-blur-sm transition-colors group-hover:border-accent-border group-hover:text-accent">
              <Maximize2 className="h-3 w-3" />
              <span>Zoom</span>
            </span>
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-6 sm:grid-cols-3 sm:gap-4">
          {project.caseStudy.metrics.map((m, idx) => (
            <div
              key={m.label}
              className={`rounded-xl border border-line bg-surface p-3.5 sm:p-4 ${
                idx === project.caseStudy.metrics.length - 1 && project.caseStudy.metrics.length === 3
                  ? 'col-span-2 sm:col-span-1'
                  : ''
              }`}
            >
              <p className="font-mono text-[9.5px] uppercase tracking-[0.07em] text-muted sm:text-[10px] sm:tracking-[0.08em]">
                {m.label}
              </p>
              <p className="mt-1 font-display text-[15px] font-semibold text-star sm:mt-1.5 sm:text-lg">
                {m.value}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-14 grid gap-12 lg:grid-cols-[200px_1fr]">
          <aside className="hidden lg:block">
            <nav aria-label="Case study sections" className="sticky top-28 space-y-1.5 border-l border-line pl-4">
              <p className="pb-2 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">On this page</p>
              {TOC_ITEMS.map((item) => {
                const active = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className={`block py-1 text-sm transition-colors ${
                      active ? 'font-medium text-accent' : 'text-muted hover:text-ink'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>
          </aside>

          <div className="max-w-3xl space-y-14">
            <section id="problem" className="scroll-mt-28">
              <h2 className="font-display text-2xl font-semibold text-ink">Problem</h2>
              <div className="mt-4 space-y-4 leading-[1.75] text-ink/85">
                {project.caseStudy.problem.map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
            </section>

            <section id="approach" className="scroll-mt-28">
              <h2 className="font-display text-2xl font-semibold text-ink">Approach</h2>
              <div className="mt-4 space-y-4 leading-[1.75] text-ink/85">
                {project.caseStudy.approach.map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
              <div className="mt-6">
                <ProjectDiagram kind={project.diagram} mode="flow" />
                <p className="mt-2.5 font-mono text-[11px] text-muted">{project.caseStudy.approachCaption}</p>
              </div>
            </section>

            <section id="build-details" className="scroll-mt-28">
              <h2 className="font-display text-2xl font-semibold text-ink">Build details</h2>
              <dl className="mt-5 divide-y divide-line rounded-2xl border border-line bg-surface">
                {project.caseStudy.buildDetails.map((row) => (
                  <div key={row.label} className="grid gap-1 px-4 py-3.5 sm:grid-cols-[180px_1fr] sm:gap-4 sm:px-5 sm:py-4">
                    <dt className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-star sm:text-[11px]">{row.label}</dt>
                    <dd className="break-words text-sm leading-relaxed text-ink/90">{row.value}</dd>
                  </div>
                ))}
              </dl>

              {project.caseStudy.aiCollaborationNote && (
                <div className="mt-5 rounded-xl border border-star-border bg-star-soft p-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-star">
                    Transparency · How AI Tools Were Used
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-ink/90">
                    {project.caseStudy.aiCollaborationNote}
                  </p>
                </div>
              )}
            </section>

            <section id="results" className="scroll-mt-28">
              <h2 className="font-display text-2xl font-semibold text-ink">Results</h2>
              <ul className="mt-4 space-y-3 leading-[1.7] text-ink/85">
                {project.caseStudy.results.map((r) => (
                  <li key={r} className="flex gap-3">
                    <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section id="challenges" className="scroll-mt-28">
              <h2 className="font-display text-2xl font-semibold text-ink">Challenges &amp; fixes</h2>
              <div className="mt-5 space-y-4">
                {project.caseStudy.challenges.map((c) => (
                  <div key={c.issue} className="rounded-2xl border border-line bg-surface p-5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-star">What broke</p>
                    <p className="mt-1 text-sm text-ink">{c.issue}</p>
                    <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.08em] text-accent">How I fixed it</p>
                    <p className="mt-1 text-sm text-muted">{c.fix}</p>
                  </div>
                ))}
              </div>
            </section>

            <section id="learned" className="scroll-mt-28">
              <h2 className="font-display text-2xl font-semibold text-ink">What I learned</h2>
              <p className="mt-4 border-l-2 border-accent-border pl-5 leading-[1.75] text-ink/90">
                {project.caseStudy.learned}
              </p>
            </section>

            <section id="next-steps" className="scroll-mt-28">
              <h2 className="font-display text-2xl font-semibold text-ink">Next steps</h2>
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-muted">
                {project.caseStudy.nextSteps.map((step) => (
                  <li key={step} className="flex gap-3">
                    <span aria-hidden="true" className="font-mono text-star">→</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </section>

            {nextProject && (
              <div className="border-t border-line pt-10">
                <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                  Next case study
                </p>
                <Link
                  to={`/projects/${nextProject.slug}`}
                  className="star-card group mt-4 flex items-center justify-between gap-4 p-6"
                >
                  <div>
                    <h3 className="font-display text-xl font-semibold text-ink transition-colors group-hover:text-accent sm:text-2xl">
                      {nextProject.shortTitle}
                    </h3>
                    <p className="mt-1 text-sm text-muted">{nextProject.summary}</p>
                  </div>
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-accent-border text-accent transition-transform group-hover:translate-x-1">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </article>

      <AnimatePresence>
        {zoomOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${project.shortTitle} expanded diagram`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomOpen(false)}
            style={{ backgroundColor: 'var(--overlay)' }}
            className="fixed inset-0 z-[80] flex items-center justify-center p-4 backdrop-blur-md"
          >
            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => {
                setZoomOpen(false);
                expandBtnRef.current?.focus();
              }}
              aria-label="Close expanded view"
              className="fixed top-5 right-5 inline-flex h-10 w-10 items-center justify-center rounded-full border border-line-strong bg-surface text-ink hover:border-accent-border"
            >
              <X className="h-5 w-5" />
            </button>
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl overflow-hidden rounded-2xl border border-line-strong bg-surface"
            >
              <div className="aspect-[16/9] w-full">
                <ProjectCover kind={project.diagram} variant="hero" className="h-full w-full" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
