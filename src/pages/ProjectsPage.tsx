import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, LayoutGrid, Sparkles } from 'lucide-react';
import { PROJECT_CATEGORIES, ProjectCategory, PROJECTS } from '../content/projects';
import { SKILL_GROUPS } from '../content/skills';
import { SectionLabel } from '../components/SectionLabel';
import { ProjectCard } from '../components/ProjectCard';
import { ConstellationSky } from '../components/ConstellationSky';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

const ACTIVELY_LEARNING = [
  ...SKILL_GROUPS.flatMap((g) => g.items.filter((i) => i.level === 'Learning').map((i) => i.name)),
  'GeoAI & Soil Temperature',
  'Robotic Arm Kinematics',
  'Edge ONNX / TensorRT',
];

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
          className="mt-6 grid grid-cols-2 gap-2 min-[400px]:flex min-[400px]:flex-wrap sm:mt-8"
        >
          {PROJECT_CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            const count =
              cat === 'All'
                ? PROJECTS.length
                : PROJECTS.filter((p) => p.categories.includes(cat)).length;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveCategory(cat)}
                className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.07em] transition-all duration-150 hover:-translate-y-0.5 sm:px-4 sm:text-[11px] sm:tracking-[0.08em] ${
                  active
                    ? 'border-accent bg-accent-soft font-semibold text-accent'
                    : 'border-line-strong bg-surface text-muted hover:border-accent-border hover:text-ink'
                }`}
              >
                <span>{cat}</span>
                <span className={`tabular-nums ${active ? 'text-accent' : 'text-muted/80'}`}>
                  ({count})
                </span>
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          aria-label={`${viewMode === 'sky' ? 'Constellation sky' : 'Grid'} view of ${activeCategory} projects`}
          className="mt-10"
        >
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

              {/* Calm, understated Incubating & Still Learning note */}
              <motion.section
                id="incubating"
                layout
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.35 }}
                aria-label="Incubating ideas and active learning"
                className="relative scroll-mt-24 overflow-hidden rounded-2xl border border-dashed border-line-strong bg-surface/60 p-5 sm:p-6 md:col-span-2"
              >
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                  <div className="max-w-2xl">
                    <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.11em] text-muted">
                      <span className="h-1.5 w-1.5 rounded-full bg-accent/80" aria-hidden="true" />
                      <span>Incubating</span>
                    </span>

                    <h3 className="mt-2 font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl">
                      Still learning &amp; experimenting quietly.
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">
                      I don&apos;t have everything figured out yet — most new projects start as small questions,
                      rough prototypes, and things I&apos;m actively studying.
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {ACTIVELY_LEARNING.map((topic) => (
                        <span
                          key={topic}
                          className="rounded-full border border-line bg-surface-soft px-2.5 py-0.5 font-mono text-[10px] text-muted"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>

                  <Link
                    to="/contact"
                    className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.09em] text-accent transition-colors hover:text-accent-hover hover:underline underline-offset-4"
                  >
                    <span>Say hello</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </motion.section>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
