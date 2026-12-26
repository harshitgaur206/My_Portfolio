import { Link } from 'react-router-dom';
import { ArrowUpRight, ExternalLink, Github } from 'lucide-react';
import { Project } from '../content/projects';
import { ProjectCover } from './ProjectCover';
import { StatusBadge } from './StatusBadge';

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <article className="star-card group flex h-full flex-col overflow-hidden">
      <Link
        to={`/projects/${project.slug}`}
        className="flex flex-1 flex-col focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-accent"
      >
        <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-line">
          <ProjectCover
            kind={project.diagram}
            className="transition-transform duration-500 ease-out group-hover:scale-[1.035]"
          />
        </div>

      <div className="relative flex flex-1 flex-col p-4 pb-3 sm:p-6 sm:pb-4">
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

          <div className="mt-4 flex flex-wrap gap-1.5">
            {project.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-line bg-surface-soft px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-muted"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </Link>

      <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-2.5 sm:px-6 sm:py-3.5">
        <div className="flex items-center gap-2">
          {project.links.github && (
            <a
              href={project.links.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${project.shortTitle} source code on GitHub`}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-line-strong bg-surface-soft px-3 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-ink transition-colors hover:border-accent-border hover:text-accent"
            >
              <Github className="h-3 w-3" />
              <span>Code</span>
            </a>
          )}
          {project.links.demo && (
            <a
              href={project.links.demo}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${project.shortTitle} live demo`}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-accent-border bg-accent-soft px-3 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-accent transition-colors hover:bg-accent hover:text-accent-ink"
            >
              <ExternalLink className="h-3 w-3" />
              <span>Live</span>
            </a>
          )}
          {!project.links.github && !project.links.demo && (
            <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-muted">
              Case study
            </span>
          )}
        </div>

        <Link
          to={`/projects/${project.slug}`}
          aria-label={`Read ${project.shortTitle} case study`}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line-strong text-muted transition-all duration-200 hover:border-accent-border hover:bg-accent-soft hover:text-accent group-hover:border-accent-border group-hover:text-accent"
        >
          <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>
    </article>
  );
}
