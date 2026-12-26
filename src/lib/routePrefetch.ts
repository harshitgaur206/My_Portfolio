/**
 * Shared dynamic import factories used by both React.lazy() in App.tsx and
 * idle / hover prefetching so tab switches happen instantaneously with no
 * "Loading view…" flash.
 */
export const routeImporters = {
  '/about': () => import('../pages/AboutPage'),
  '/projects': () => import('../pages/ProjectsPage'),
  '/projects/:slug': () => import('../pages/ProjectDetailPage'),
  '/resume': () => import('../pages/ResumePage'),
  '/contact': () => import('../pages/ContactPage'),
  '/life': () => import('../pages/LifePage'),
  '/music': () => import('../pages/MusicPage'),
  '/404': () => import('../pages/NotFoundPage'),
} as const;

const prefetched = new Set<string>();

export function prefetchRoute(path: string): void {
  const key = path.startsWith('/projects/') ? '/projects/:slug' : path;
  if (prefetched.has(key)) return;
  const loader = routeImporters[key as keyof typeof routeImporters];
  if (!loader) return;
  prefetched.add(key);
  loader().catch(() => {
    // Allow retry if a transient network glitch interrupted prefetch
    prefetched.delete(key);
  });
}

export function prefetchCoreRoutesOnIdle(): () => void {
  const corePaths = ['/about', '/projects', '/projects/:slug', '/resume', '/contact'];
  const heavyPaths = ['/life', '/music'];

  const schedule = (cb: () => void, timeoutMs: number): number => {
    const win = window as Window & {
      requestIdleCallback?: (fn: () => void, opts?: { timeout: number }) => number;
    };
    if (typeof win.requestIdleCallback === 'function') {
      return win.requestIdleCallback(cb, { timeout: timeoutMs });
    }
    return window.setTimeout(cb, Math.min(timeoutMs, 1000));
  };

  const cancel = (id: number) => {
    const win = window as Window & { cancelIdleCallback?: (handle: number) => void };
    if (typeof win.cancelIdleCallback === 'function') {
      win.cancelIdleCallback(id);
    } else {
      window.clearTimeout(id);
    }
  };

  const coreTimer = schedule(() => {
    corePaths.forEach((p) => prefetchRoute(p));
  }, 900);

  const heavyTimer = window.setTimeout(() => {
    schedule(() => {
      heavyPaths.forEach((p) => prefetchRoute(p));
    }, 1500);
  }, 2200);

  return () => {
    cancel(coreTimer);
    window.clearTimeout(heavyTimer);
  };
}
