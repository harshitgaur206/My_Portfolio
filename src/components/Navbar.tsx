import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { NAV_LINKS, SITE } from '../content/site';
import { ThemeToggle } from './ThemeToggle';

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
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const isRouteActive = (to: string) =>
    to === '/' ? location.pathname === '/' : location.pathname === to || location.pathname.startsWith(`${to}/`);

  const desktopLinks = [{ label: 'Home', to: '/' }, ...NAV_LINKS, { label: 'Resume', to: '/resume' }];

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
          {/* Left: bespoke orbiting HG monogram + two-tier editorial brand lockup */}
          <Link
            to="/"
            aria-label={`${SITE.name} — Home`}
            className="group relative inline-flex shrink-0 items-center gap-2.5 text-ink sm:gap-3"
          >
            <span className="relative flex h-10 w-10 items-center justify-center rounded-full border border-line-strong bg-surface/95 font-display text-xs font-bold tracking-tight text-ink shadow-[0_2px_10px_-4px_rgba(0,0,0,0.18)] transition-all duration-300 group-hover:scale-105 group-hover:border-accent group-hover:bg-accent-soft group-hover:text-accent">
              {/* Delicate rotating orbital hairline ring */}
              <svg
                viewBox="0 0 44 44"
                aria-hidden="true"
                className="pointer-events-none absolute -inset-[3px] h-[calc(100%+6px)] w-[calc(100%+6px)] motion-safe:animate-[spin_18s_linear_infinite] group-hover:motion-safe:animate-[spin_6s_linear_infinite]"
              >
                <circle
                  cx="22"
                  cy="22"
                  r="20.5"
                  fill="none"
                  stroke="var(--accent)"
                  strokeOpacity="0.45"
                  strokeWidth="1"
                  strokeDasharray="10 8 3 8"
                  strokeLinecap="round"
                />
                <circle cx="22" cy="1.5" r="2" fill="var(--accent)" />
              </svg>
              <span className="relative z-10 inline-block origin-center scale-y-[1.35] text-[12.5px] font-bold tracking-[0.06em]">
                {SITE.monogram}
              </span>
            </span>

            <span className="flex flex-col leading-none">
              <span className="font-display text-[14.5px] font-bold tracking-tight text-ink transition-colors sm:text-[15px]">
                Harshit{' '}
                <span className="transition-colors duration-200 group-hover:text-accent">Gaur</span>
              </span>
              <span className="mt-0.5 hidden font-mono text-[8.5px] uppercase tracking-[0.14em] text-muted transition-colors group-hover:text-star sm:inline">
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
                    onMouseEnter={() => setHoveredPath(item.to)}
                    onFocus={() => setHoveredPath(item.to)}
                    onBlur={() => setHoveredPath(null)}
                    className={`group relative inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors xl:px-3.5 ${
                      active ? 'text-bg' : 'text-muted hover:text-ink'
                    }`}
                  >
                    {/* Smoothly gliding inverted pill for the active route */}
                    {active && (
                      <motion.span
                        layoutId="active-nav-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-ink"
                      />
                    )}

                    {/* Viewfinder corner brackets on active or hovered/focused link */}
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
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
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
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-bg/98 px-6 pt-24 pb-10 backdrop-blur-xl lg:hidden"
          >
            <div className="flex flex-col gap-3">
              {desktopLinks.map((item, idx) => {
                const active = isRouteActive(item.to);
                return (
                  <motion.div
                    key={item.to}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, delay: idx * 0.03 }}
                  >
                    <Link
                      to={item.to}
                      className={`flex items-center justify-between border-b border-line py-3 font-display text-3xl font-semibold tracking-tight ${
                        active ? 'text-accent' : 'text-ink'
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

            <div className="flex flex-col gap-2 pt-6 font-mono text-xs uppercase tracking-[0.08em] text-muted">
              <span>{SITE.location}</span>
              <a
                href={`mailto:${SITE.email}`}
                className="text-accent underline decoration-accent/40 underline-offset-4"
              >
                {SITE.email}
              </a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
