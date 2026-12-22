import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Project } from '../content/projects';
import { ProjectDiagram } from './ProjectDiagram';
import { StatusBadge } from './StatusBadge';

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <Link
      to={`/projects/${project.slug}`}
      className="star-card group flex h-full flex-col overflow-hidden"
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-line">
        <ProjectDiagram
          kind={project.diagram}
          mode="cover"
          className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between gap-3">
          <StatusBadge label={project.status} />
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
            {project.year}
          </span>
        </div>

        <h3 className="mt-4 font-display text-xl font-semibold tracking-tight text-ink transition-colors group-hover:text-accent">
          {project.shortTitle}
        </h3>

        <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
          {project.summary}
        </p>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
          <div className="flex flex-wrap gap-1.5">
            {project.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-line bg-surface-soft px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-muted"
              >
                {tag}
              </span>
            ))}
          </div>

          <span
            aria-hidden="true"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line-strong text-muted transition-all duration-200 group-hover:border-accent-border group-hover:bg-accent-soft group-hover:text-accent"
          >
            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
