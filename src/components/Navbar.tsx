import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowUpRight, Download, Github, Linkedin, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { SITE } from '../content/site';
import { ThemeToggle } from './ThemeToggle';
import { prefetchRoute } from '../lib/routePrefetch';

function PillBrackets({ show }: { show: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute -inset-[3px] transition-all duration-150 ${
        show ? 'scale-100 opacity-100' : 'scale-110 opacity-0'
      }`}
    >
      <span className="absolute top-0 left-0 h-2 w-2 border-t-2 border-l-2 border-accent" />
      <span className="absolute top-0 right-0 h-2 w-2 border-t-2 border-r-2 border-accent" />
      <span className="absolute bottom-0 left-0 h-2 w-2 border-b-2 border-l-2 border-accent" />
      <span className="absolute right-0 bottom-0 h-2 w-2 border-r-2 border-b-2 border-accent" />
    </span>
  );
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredPath, setHoveredPath] = useState<string | null>(null);
  const menuToggleRef = useRef<HTMLButtonElement>(null);
  const openedByKeyboardRef = useRef(false);
  const firstMobileLinkRef = useRef<HTMLAnchorElement>(null);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Move focus to first nav link only when opened via keyboard so mouse/tap doesn't show a jarring outline box
    const focusTimer = openedByKeyboardRef.current
      ? window.setTimeout(() => {
          firstMobileLinkRef.current?.focus();
        }, 60)
      : undefined;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        menuToggleRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      if (focusTimer) window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const isRouteActive = (to: string) =>
    to === '/' ? location.pathname === '/' : location.pathname === to || location.pathname.startsWith(`${to}/`);

  const desktopLinks = [
    { label: 'Home', to: '/' },
    { label: 'About', to: '/about' },
    { label: 'Projects', to: '/projects' },
    { label: 'Resume', to: '/resume' },
    { label: 'Contact', to: '/contact' },
    { label: 'Me', to: '/life' },
  ];

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[70] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-semibold focus:text-accent-ink"
      >
        Skip to content
      </a>

      <header
        style={scrolled || menuOpen ? { backgroundColor: 'var(--surface-header)' } : undefined}
        className={`fixed inset-x-0 top-0 z-50 transition-[border-color] duration-200 ${
          scrolled || menuOpen ? 'border-b border-line backdrop-blur-md' : 'border-b border-transparent bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 w-full max-w-[1380px] items-center justify-between gap-3 px-4 sm:px-5 md:h-[76px] md:px-8">
          {/* Left: crisp geometric HG monogram mark + editorial wordmark */}
          <Link
            to="/"
            aria-label={`${SITE.name} — Home`}
            className="group relative inline-flex shrink-0 items-center gap-2.5 text-ink sm:gap-3"
          >
            <span className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-line-strong bg-surface shadow-[0_2px_10px_-4px_rgba(0,0,0,0.14)] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-accent group-hover:bg-accent-soft sm:h-10 sm:w-10">
              <svg viewBox="0 0 36 36" className="h-5 w-5 sm:h-[22px] sm:w-[22px]" fill="none" aria-hidden="true">
                <path
                  d="M7 9V27M16.5 9V27M7 18H16.5"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-ink transition-colors duration-200 group-hover:text-accent"
                />
                <path
                  d="M29 12.2C27.9 10.2 26 9 23.7 9C20.2 9 18 12.4 18 18C18 23.6 20.2 27 23.9 27C26.7 27 29 25 29 21.8V18.8H24.6"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-ink transition-colors duration-200 group-hover:text-accent"
                />
                <circle cx="30" cy="27" r="1.9" fill="var(--accent)" />
              </svg>
            </span>

            <span className="flex flex-col leading-none">
              <span className="font-display text-[14.5px] font-bold tracking-tight text-ink sm:text-[15.5px]">
                Harshit{' '}
                <span className="transition-colors duration-200 group-hover:text-accent">Gaur</span>
              </span>
              <span className="mt-1 hidden font-mono text-[8.5px] uppercase tracking-[0.14em] text-muted transition-colors group-hover:text-star sm:inline">
                Build · Explore
              </span>
            </span>
          </Link>

          {/* Right: rounded floating pill navbar with gliding inverted pill + corner brackets */}
          <div className="hidden items-center gap-2.5 lg:flex">
            <nav
              aria-label="Primary navigation"
              style={{ backgroundColor: 'var(--surface-header)' }}
              onMouseLeave={() => setHoveredPath(null)}
              className="flex items-center gap-0.5 rounded-full border border-line-strong px-2 py-1.5 backdrop-blur-md"
            >
              {desktopLinks.map((item) => {
                const active = isRouteActive(item.to);
                const hovered = hoveredPath === item.to;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onMouseEnter={() => {
                      setHoveredPath(item.to);
                      prefetchRoute(item.to);
                    }}
                    onFocus={() => {
                      setHoveredPath(item.to);
                      prefetchRoute(item.to);
                    }}
                    onBlur={() => setHoveredPath(null)}
                    className={`group relative inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors xl:px-3.5 ${
                      active ? 'text-bg' : 'text-muted hover:text-ink'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="active-nav-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-ink"
                      />
                    )}

                    <PillBrackets show={hovered || (active && hoveredPath === null)} />

                    {active && (
                      <span
                        aria-hidden="true"
                        style={{ boxShadow: '0 0 8px var(--accent)' }}
                        className="relative z-10 h-1.5 w-1.5 rounded-full bg-accent"
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>

            <ThemeToggle compact />
          </div>

          {/* Mobile / Tablet Controls */}
          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggle compact />
            <button
              ref={menuToggleRef}
              type="button"
              onClick={(e) => {
                openedByKeyboardRef.current = e.detail === 0;
                setMenuOpen((prev) => !prev);
              }}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line-strong bg-surface text-ink transition-colors hover:border-accent-border"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Full-screen mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-menu"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            style={{ backgroundColor: 'var(--bg)' }}
            className="fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto px-5 pt-22 pb-8 lg:hidden"
          >
            <div className="flex flex-col gap-1.5 sm:gap-2">
              {desktopLinks.map((item, idx) => {
                const active = isRouteActive(item.to);
                return (
                  <motion.div
                    key={item.to}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: idx * 0.03 }}
                  >
                    <Link
                      ref={idx === 0 ? firstMobileLinkRef : undefined}
                      to={item.to}
                      onClick={() => setMenuOpen(false)}
                      aria-current={active ? 'page' : undefined}
                      className={`flex min-h-[50px] items-center justify-between rounded-lg border-b border-line px-1 py-2.5 font-display text-2xl font-semibold tracking-tight transition-colors focus-visible:bg-accent-soft focus-visible:outline-none sm:text-3xl ${
                        active ? 'text-accent' : 'text-ink hover:text-accent'
                      }`}
                    >
                      <span>{item.label}</span>
                      {active ? (
                        <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-accent" />
                      ) : (
                        <span className="font-mono text-xs text-muted">0{idx + 1}</span>
                      )}
                    </Link>
                  </motion.div>
                );
              })}
            </div>

            <div className="mt-8 space-y-5 border-t border-line pt-6">
              <div className="flex flex-wrap gap-2.5">
                <a
                  href={SITE.resumePath}
                  download={SITE.resumeFileName}
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Resume</span>
                </a>
                <Link
                  to="/contact"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-line-strong bg-surface px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-accent-border hover:text-accent"
                >
                  <span>Say hi</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-col gap-1 font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                  <span>{SITE.location}</span>
                  <a
                    href={`mailto:${SITE.email}`}
                    className="normal-case tracking-normal text-accent underline decoration-accent/40 underline-offset-4"
                  >
                    {SITE.email}
                  </a>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={SITE.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub profile"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line-strong bg-surface text-ink transition-colors hover:border-accent hover:text-accent"
                  >
                    <Github className="h-4 w-4" />
                  </a>
                  <a
                    href={SITE.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn profile"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line-strong bg-surface text-ink transition-colors hover:border-star hover:text-star"
                  >
                    <Linkedin className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
