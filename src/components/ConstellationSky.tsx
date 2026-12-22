import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Project } from '../content/projects';
import { StatusBadge } from './StatusBadge';

interface ConstellationSkyProps {
  projects: Project[];
}

interface Edge {
  a: Project;
  b: Project;
  shared: string[];
}

export function ConstellationSky({ projects }: ConstellationSkyProps) {
  const navigate = useNavigate();
  const [activeSlug, setActiveSlug] = useState<string | null>(null);

  const edges = useMemo<Edge[]>(() => {
    const list: Edge[] = [];
    for (let i = 0; i < projects.length; i++) {
      for (let j = i + 1; j < projects.length; j++) {
        const shared = projects[i].categories.filter((c) => projects[j].categories.includes(c));
        if (shared.length > 0) {
          list.push({ a: projects[i], b: projects[j], shared });
        }
      }
    }
    return list;
  }, [projects]);

  const activeProject = projects.find((p) => p.slug === activeSlug) ?? null;

  const isNeighbor = (slug: string) => {
    if (!activeSlug) return false;
    if (slug === activeSlug) return true;
    return edges.some(
      (e) =>
        (e.a.slug === activeSlug && e.b.slug === slug) ||
        (e.b.slug === activeSlug && e.a.slug === slug)
    );
  };

  const dust = [
    [8, 18], [16, 48], [32, 14], [58, 16], [78, 14], [91, 24],
    [12, 82], [44, 52], [65, 56], [88, 78], [72, 86], [28, 88],
    [40, 36], [84, 44], [50, 88],
  ];

  return (
    <div className="rounded-2xl border border-line bg-surface p-3 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
        <span>Sky Map · Connected by shared domain tags</span>
        <span className="inline-flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-star" /> Highlight / Active
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-accent" /> Connected Star
          </span>
        </span>
      </div>

      <div className="relative overflow-hidden rounded-xl border border-line bg-bg">
        <svg viewBox="0 8 100 84" className="aspect-[4/3] w-full select-none sm:aspect-[16/9]" role="group" aria-label="Interactive constellation map of projects">
          {dust.map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r={i % 3 === 0 ? 0.36 : 0.24} fill="var(--text)" opacity={0.18 + (i % 4) * 0.08} />
          ))}

          {edges.map((edge) => {
            const connected = activeSlug && (edge.a.slug === activeSlug || edge.b.slug === activeSlug);
            const dimmed = activeSlug && !connected;
            return (
              <line
                key={`${edge.a.slug}-${edge.b.slug}`}
                x1={edge.a.starPos.x}
                y1={edge.a.starPos.y}
                x2={edge.b.starPos.x}
                y2={edge.b.starPos.y}
                stroke="var(--accent)"
                strokeOpacity={connected ? 0.72 : dimmed ? 0.06 : 0.22}
                strokeWidth={connected ? 0.38 : 0.22}
                className="transition-all duration-200"
              />
            );
          })}

          {projects.map((p) => {
            const isSelected = activeSlug === p.slug;
            const linked = isNeighbor(p.slug);
            const dimmed = activeSlug !== null && !linked;
            const isHighlight = isSelected || (!activeSlug && p.starHighlight);

            return (
              <g
                key={p.slug}
                role="button"
                tabIndex={0}
                aria-label={`${p.shortTitle} (${p.status}) — click to open case study`}
                onMouseEnter={() => setActiveSlug(p.slug)}
                onMouseLeave={() => setActiveSlug(null)}
                onFocus={() => setActiveSlug(p.slug)}
                onBlur={() => setActiveSlug(null)}
                onClick={() => navigate(`/projects/${p.slug}`)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate(`/projects/${p.slug}`);
                  }
                }}
                className="cursor-pointer outline-none"
                style={{ opacity: dimmed ? 0.28 : 1, transition: 'opacity 0.2s ease' }}
              >
                <circle
                  cx={p.starPos.x}
                  cy={p.starPos.y}
                  r={isSelected ? 4.4 : 2.8}
                  fill={isHighlight ? 'var(--star)' : 'var(--accent)'}
                  opacity={isSelected ? 0.24 : 0.12}
                  className="transition-all duration-200"
                />
                <circle
                  cx={p.starPos.x}
                  cy={p.starPos.y}
                  r={isSelected ? 1.55 : p.starHighlight ? 1.2 : 0.95}
                  fill={isHighlight ? 'var(--star)' : 'var(--accent)'}
                  className="transition-all duration-200"
                />
                <text
                  x={p.starPos.x}
                  y={p.starPos.y > 72 ? p.starPos.y - 3.6 : p.starPos.y + 4.8}
                  textAnchor="middle"
                  fill={isSelected ? 'var(--star)' : 'var(--text)'}
                  fontSize="3.1"
                  fontFamily="'JetBrains Mono', monospace"
                  className="pointer-events-none transition-colors duration-200"
                >
                  {p.shortTitle}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="flex min-h-[76px] flex-col justify-between gap-2 border-t border-line bg-surface/95 px-4 py-3 sm:flex-row sm:items-center">
          {activeProject ? (
            <>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-base font-semibold text-star">
                    {activeProject.shortTitle}
                  </span>
                  <StatusBadge label={activeProject.status} />
                </div>
                <p className="mt-0.5 truncate text-xs text-muted">{activeProject.summary}</p>
              </div>
              <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
                Click star to open →
              </span>
            </>
          ) : (
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
              Hover or tab onto any star to trace shared domains. Click a star to open its case study.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
