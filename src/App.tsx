import { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Analytics } from '@vercel/analytics/react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ClickReticle } from './components/ClickReticle';
import { SiteLoadingScreen } from './components/SiteLoadingScreen';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { BackToTopButton } from './components/BackToTopButton';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomePage } from './pages/HomePage';
import { prefetchCoreRoutesOnIdle, routeImporters } from './lib/routePrefetch';

// Lazy-load secondary routes via shared importers (prefetched on idle & nav hover for instant switching)
const AboutPage = lazy(() => routeImporters['/about']().then((m) => ({ default: m.AboutPage })));
const ProjectsPage = lazy(() => routeImporters['/projects']().then((m) => ({ default: m.ProjectsPage })));
const ProjectDetailPage = lazy(() =>
  routeImporters['/projects/:slug']().then((m) => ({ default: m.ProjectDetailPage }))
);
const ResumePage = lazy(() => routeImporters['/resume']().then((m) => ({ default: m.ResumePage })));
const ContactPage = lazy(() => routeImporters['/contact']().then((m) => ({ default: m.ContactPage })));
const LifePage = lazy(() => routeImporters['/life']().then((m) => ({ default: m.LifePage })));
const MusicPage = lazy(() => routeImporters['/music']().then((m) => ({ default: m.MusicPage })));
const NotFoundPage = lazy(() => routeImporters['/404']().then((m) => ({ default: m.NotFoundPage })));
const CommandTerminal = lazy(() =>
  import('./components/CommandTerminal').then((m) => ({ default: m.CommandTerminal }))
);

function RouteLoadingFallback() {
  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-label="Loading page view"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.14, duration: 0.22 }}
      className="relative flex min-h-[76svh] flex-col items-center justify-center overflow-hidden bg-bg px-6 pt-20"
    >
      {/* Subtle architectural dot backdrop */}
      <div aria-hidden="true" className="blueprint-grid pointer-events-none absolute inset-0 opacity-28" />

      {/* Minimal optical frame with live sliding beam & geometric HG monogram */}
      <div className="relative z-10 flex flex-col items-center">
        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-line-strong bg-surface shadow-[var(--shadow-card)]">
          {/* Corner viewfinder brackets */}
          <span aria-hidden="true" className="pointer-events-none absolute -inset-2">
            <span className="absolute top-0 left-0 h-2.5 w-2.5 border-t border-l border-accent" />
            <span className="absolute top-0 right-0 h-2.5 w-2.5 border-t border-r border-accent" />
            <span className="absolute bottom-0 left-0 h-2.5 w-2.5 border-b border-l border-accent" />
            <span className="absolute right-0 bottom-0 h-2.5 w-2.5 border-r border-b border-accent" />
          </span>

          <svg viewBox="0 0 36 36" className="h-8 w-8" fill="none" aria-hidden="true">
            <motion.path
              d="M7 9V27M16.5 9V27M7 18H16.5"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-ink"
              animate={{ opacity: [0.35, 1, 0.35] }}
              transition={{ duration: 1.25, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.path
              d="M29 12.2C27.9 10.2 26 9 23.7 9C20.2 9 18 12.4 18 18C18 23.6 20.2 27 23.9 27C26.7 27 29 25 29 21.8V18.8H24.6"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-ink"
              animate={{ opacity: [0.35, 1, 0.35] }}
              transition={{ duration: 1.25, delay: 0.16, repeat: Infinity, ease: 'easeInOut' }}
            />
            <circle cx="30" cy="27" r="2" fill="var(--accent)" className="motion-safe:animate-pulse" />
          </svg>
        </div>

        {/* Hairline shuttle progress rail */}
        <div className="relative mt-6 h-[2px] w-36 overflow-hidden rounded-full bg-line">
          <motion.span
            aria-hidden="true"
            initial={{ x: '-100%' }}
            animate={{ x: '220%' }}
            transition={{ duration: 1.15, repeat: Infinity, ease: [0.4, 0, 0.2, 1] }}
            className="absolute inset-y-0 left-0 w-1/2 rounded-full bg-gradient-to-r from-transparent via-accent to-star"
          />
        </div>

        <div className="mt-3 flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.16em] text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-accent/80 motion-safe:animate-pulse" aria-hidden="true" />
          <span>Opening view</span>
        </div>
      </div>
    </motion.div>
  );
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = hash.slice(1);
      const timer = window.setTimeout(() => {
        const target = document.getElementById(id);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      }, 60);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
}

function Shell() {
  const location = useLocation();
  const [terminalOpen, setTerminalOpen] = useState(false);

  // Quietly prefetch route chunks on idle so navigation feels instant
  useEffect(() => prefetchCoreRoutesOnIdle(), []);

  // Hidden constellation shell toggled with backtick (`) when not typing inside inputs
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '`') return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) return;
      e.preventDefault();
      setTerminalOpen((prev) => !prev);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="flex min-h-[100svh] flex-col bg-bg text-ink">
      <ScrollToTop />
      <Navbar />
      <ScrollProgressBar />

      <main id="main-content" className="flex-1">
        <ErrorBoundary>
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
            >
              <Suspense fallback={<RouteLoadingFallback />}>
                <Routes location={location}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/life" element={<LifePage />} />
                  <Route path="/music" element={<MusicPage />} />
                  <Route path="/projects" element={<ProjectsPage />} />
                  <Route path="/projects/:slug" element={<ProjectDetailPage />} />
                  <Route path="/resume" element={<ResumePage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </ErrorBoundary>
      </main>

      <Footer onOpenTerminal={() => setTerminalOpen(true)} />
      <BackToTopButton />

      {terminalOpen && (
        <Suspense fallback={null}>
          <CommandTerminal open={terminalOpen} onClose={() => setTerminalOpen(false)} />
        </Suspense>
      )}
      <ClickReticle />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <SiteLoadingScreen />
        <Shell />
      </BrowserRouter>
      <Analytics />
    </MotionConfig>
  );
}
