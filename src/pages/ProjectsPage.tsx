import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LayoutGrid, Sparkles } from 'lucide-react';
import { PROJECT_CATEGORIES, ProjectCategory, PROJECTS } from '../content/projects';
import { SectionLabel } from '../components/SectionLabel';
import { ProjectCard } from '../components/ProjectCard';
import { ConstellationSky } from '../components/ConstellationSky';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function ProjectsPage() {
  useDocumentTitle(
    'Projects — Harshit Gaur',
    'Index of computer vision, full-stack web, and embedded hardware projects by Harshit Gaur.'
  );

  const [activeCategory, setActiveCategory] = useState<'All' | ProjectCategory>('All');
  const [viewMode, setViewMode] = useState<'grid' | 'sky'>('grid');

  const filtered = useMemo(() => {
    const sorted = [...PROJECTS].sort((a, b) => a.order - b.order);
    if (activeCategory === 'All') return sorted;
    return sorted.filter((p) => p.categories.includes(activeCategory));
  }, [activeCategory]);

  return (
    <div className="bg-bg pt-28 pb-24 md:pt-36">
      <div className="container-star">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <SectionLabel index="01" label="Projects Index" />
            <h1 className="font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">
              Every star on the map
            </h1>
            <p className="mt-4 max-w-2xl text-muted">
              Filter by domain or switch to Sky view to see how computer vision, software systems, and
              hardware connect together.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Project view mode"
            className="inline-flex w-fit items-center rounded-full border border-line-strong bg-surface p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'grid'}
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] transition-colors ${
                viewMode === 'grid'
                  ? 'bg-accent font-semibold text-accent-ink'
                  : 'text-muted hover:text-ink'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Grid</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'sky'}
              onClick={() => setViewMode('sky')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] transition-colors ${
                viewMode === 'sky'
                  ? 'bg-accent font-semibold text-accent-ink'
                  : 'text-muted hover:text-ink'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Sky</span>
            </button>
          </div>
        </div>

        <div
          role="group"
          aria-label="Filter projects by category"
          className="mt-8 flex flex-wrap gap-2"
        >
          {PROJECT_CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveCategory(cat)}
                className={`rounded-full border px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.08em] transition-all duration-150 hover:-translate-y-0.5 sm:px-4 sm:text-[11px] ${
                  active
                    ? 'border-accent bg-accent-soft text-accent'
                    : 'border-line-strong bg-surface text-muted hover:border-accent-border hover:text-ink'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="mt-10">
          {viewMode === 'sky' ? (
            <ConstellationSky projects={filtered} />
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-line bg-surface p-12 text-center">
              <p className="font-display text-xl font-semibold text-ink">
                No stars match this filter yet.
              </p>
              <p className="mt-2 text-sm text-muted">
                Try switching back to &ldquo;All&rdquo; to explore the full constellation.
              </p>
              <button
                type="button"
                onClick={() => setActiveCategory('All')}
                className="mt-5 rounded-full bg-accent px-5 py-2 text-sm font-semibold text-accent-ink"
              >
                Show all projects
              </button>
            </div>
          ) : (
            <motion.div layout className="grid gap-6 md:grid-cols-2">
              <AnimatePresence mode="popLayout">
                {filtered.map((project) => (
                  <motion.div
                    layout
                    key={project.slug}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.25 }}
                    className="h-full"
                  >
                    <ProjectCard project={project} />
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Incubating teaser card */}
              <motion.div
                layout
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35 }}
                className="relative flex min-h-[220px] flex-col justify-between overflow-hidden rounded-2xl border border-dashed border-accent-border/75 bg-surface/55 p-6 sm:p-7"
              >
                <div aria-hidden="true" className="blueprint-grid pointer-events-none absolute inset-0 opacity-35" />
                <div className="relative z-10 flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 rounded-full border border-accent-border bg-accent-soft px-3 py-1 font-mono text-[10px] uppercase tracking-[0.11em] text-accent">
                    <span className="relative flex h-2 w-2" aria-hidden="true">
                      <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-65 motion-safe:animate-ping" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
                    </span>
                    <span>Incubating</span>
                  </span>
                  <Sparkles className="h-4 w-4 text-star/80" />
                </div>

                <div className="relative z-10 mt-8">
                  <h3 className="font-display text-2xl font-bold tracking-tight text-ink">
                    A lot more is coming soon.
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
                    New ideas, prototypes, and late-night experiments are quietly incubating in the background — check back soon.
                  </p>
                </div>
              </motion.div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
