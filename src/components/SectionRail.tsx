import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export interface RailSection {
  id: string;
  code: string;
  label: string;
}

interface SectionRailProps {
  sections: RailSection[];
}

/**
 * Minimal architectural right-edge index ruler (replaces the bulky dot pill):
 * a delicate hairline progress track, crisp horizontal section ticks, a sliding
 * active indicator, and clean hover labels that glide open together.
 */
export function SectionRail({ sections }: SectionRailProps) {
  const [activeId, setActiveId] = useState(sections[0]?.id ?? '');
  const [expanded, setExpanded] = useState(false);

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
      { threshold: [0.15, 0.4, 0.65] }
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
  const currentSection = sections[currentIdx] ?? sections[0];
  const progressPct = sections.length > 1 ? (currentIdx / (sections.length - 1)) * 100 : 100;

  return (
    <aside
      aria-label="Section quick navigation"
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      onFocus={() => setExpanded(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setExpanded(false);
        }
      }}
      className="fixed top-1/2 right-3 z-40 hidden -translate-y-1/2 flex-col items-end lg:right-5 lg:flex"
    >
      {/* Active floating coordinate readout */}
      <div className="mb-3 flex items-center gap-1.5 pr-0.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-muted tabular-nums">
        <span className="font-semibold text-accent">{currentSection?.code}</span>
        <span className="opacity-45">/</span>
        <span>{String(sections.length).padStart(2, '0')}</span>
      </div>

      {/* Hairline index ticks + vertical scroll progress spine */}
      <div className="relative flex flex-col items-end gap-4 py-1 pr-2">
        {/* Background vertical spine */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 bottom-0 w-px bg-line-strong/80"
        />
        {/* Live sliding fill along the spine */}
        <motion.span
          aria-hidden="true"
          animate={{ height: `${progressPct}%` }}
          transition={{ type: 'spring', stiffness: 200, damping: 28 }}
          className="pointer-events-none absolute top-0 right-0 w-[2px] translate-x-[0.5px] rounded-full bg-accent"
        />

        {sections.map((section) => {
          const active = activeId === section.id;
          return (
            <button
              key={section.id}
              type="button"
              onClick={() => jumpTo(section.id)}
              aria-label={`Jump to ${section.label}`}
              aria-current={active ? 'true' : undefined}
              className="group flex items-center gap-2.5 py-0.5 focus-visible:outline-offset-4"
            >
              {/* Crisp label revealed on hover/focus */}
              <span
                className={`whitespace-nowrap font-mono text-[9.5px] uppercase tracking-[0.1em] transition-all duration-200 ${
                  expanded
                    ? active
                      ? 'translate-x-0 font-semibold text-accent opacity-100'
                      : 'translate-x-0 text-muted opacity-90 group-hover:text-ink'
                    : 'pointer-events-none translate-x-2 opacity-0'
                }`}
              >
                {section.label}
              </span>

              {/* Horizontal architectural ruler tick */}
              <span
                className={`block h-[1.5px] rounded-full transition-all duration-250 ${
                  active
                    ? 'w-7 bg-accent'
                    : 'w-3 bg-muted/50 group-hover:w-5 group-hover:bg-ink'
                }`}
              />
            </button>
          );
        })}
      </div>
    </aside>
  );
}
