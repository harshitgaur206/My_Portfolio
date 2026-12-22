import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

export interface RailSection {
  id: string;
  code: string;
  label: string;
}

interface SectionRailProps {
  sections: RailSection[];
}

export function SectionRail({ sections }: SectionRailProps) {
  const [activeId, setActiveId] = useState(sections[0]?.id ?? '');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { threshold: [0.2, 0.45, 0.7] }
    );

    sections.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [sections]);

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const currentIdx = Math.max(0, sections.findIndex((s) => s.id === activeId));
  const step = (delta: number) => {
    const nextIdx = Math.min(sections.length - 1, Math.max(0, currentIdx + delta));
    jumpTo(sections[nextIdx].id);
  };

  return (
    <aside
      aria-label="Section quick navigation"
      className="fixed top-1/2 right-3 z-40 hidden -translate-y-1/2 flex-col items-center gap-2 rounded-full border border-line bg-surface/85 px-2 py-2.5 backdrop-blur-md lg:right-5 lg:flex"
    >
      <button
        type="button"
        onClick={() => step(-1)}
        disabled={currentIdx === 0}
        aria-label="Previous section"
        className="inline-flex h-6 w-6 items-center justify-center rounded-full text-muted transition-colors hover:text-accent disabled:opacity-30"
      >
        <ChevronUp className="h-3.5 w-3.5" />
      </button>

      <div className="flex flex-col items-center gap-2.5 py-1">
        {sections.map((section) => {
          const active = activeId === section.id;
          const showLabel = hoveredId === section.id;
          return (
            <div
              key={section.id}
              className="relative flex items-center"
              onMouseEnter={() => setHoveredId(section.id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              {showLabel && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-8 whitespace-nowrap rounded-full border border-accent-border bg-surface px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-ink shadow-sm"
                >
                  <span className="text-accent">{section.code}</span> {section.label}
                </span>
              )}

              <button
                type="button"
                onClick={() => jumpTo(section.id)}
                aria-label={`Jump to ${section.label}`}
                aria-current={active ? 'true' : undefined}
                className="flex h-3 w-3 items-center justify-center rounded-full transition-transform hover:scale-125"
              >
                <span
                  style={active ? { boxShadow: '0 0 10px var(--accent)' } : undefined}
                  className={`block rounded-full transition-all duration-200 ${
                    active ? 'h-2.5 w-2.5 bg-accent' : 'h-1.5 w-1.5 bg-muted/45 hover:bg-ink'
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => step(1)}
        disabled={currentIdx === sections.length - 1}
        aria-label="Next section"
        className="inline-flex h-6 w-6 items-center justify-center rounded-full text-muted transition-colors hover:text-accent disabled:opacity-30"
      >
        <ChevronDown className="h-3.5 w-3.5" />
      </button>
    </aside>
  );
}
