import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function NotFoundPage() {
  useDocumentTitle('404 — Off the map | Harshit Gaur');

  return (
    <section className="static-starfield flex min-h-[82svh] flex-col items-center justify-center bg-bg px-6 py-28 text-center sm:py-32">
      <div className="relative mb-8 flex h-24 w-24 items-center justify-center">
        <span
          aria-hidden="true"
          style={{ boxShadow: '0 0 28px 8px var(--star-border)' }}
          className="animate-star-drift h-4 w-4 rounded-full bg-star"
        />
      </div>

      <p className="font-mono-label text-star">Error 404 · Uncharted Coordinate</p>
      <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">
        You drifted off the map.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-muted sm:text-base">
        That page isn&apos;t in this constellation. Head back home to pick a brighter star.
      </p>

      <Link
        to="/"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Return to Home</span>
      </Link>
    </section>
  );
}
