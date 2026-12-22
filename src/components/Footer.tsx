import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  Compass,
  Copy,
  FileText,
  Github,
  Linkedin,
  Mail,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { SITE } from '../content/site';
import { ParticleBackground } from './ParticleBackground';

interface FooterProps {
  onOpenTerminal: () => void;
}

function formatISTTime(): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '--:--';
  }
}

export function Footer({ onOpenTerminal }: FooterProps) {
  const [copied, setCopied] = useState(false);
  const [istTime, setIstTime] = useState<string>(() => formatISTTime());

  useEffect(() => {
    const id = window.setInterval(() => setIstTime(formatISTTime()), 15_000);
    return () => window.clearInterval(id);
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--fmx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--fmy', `${e.clientY - rect.top}px`);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative overflow-hidden border-t border-line bg-bg">
      <ParticleBackground densityScale={0.48} />

      {/* Top gradient accent hairline */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-accent/60 to-transparent"
      />

      {/* Ambient oversized editorial watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-8 flex justify-center overflow-hidden select-none sm:bottom-6"
      >
        <span className="whitespace-nowrap font-display text-[clamp(4.2rem,15vw,13rem)] font-bold leading-none tracking-[-0.05em] text-ink opacity-[0.03]">
          NEXT ORBIT
        </span>
      </div>

      <div className="container-star relative z-10 py-14 sm:py-16 md:py-22">
        <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left 7 Cols: Bold Next Coordinate Callout */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex min-w-0 flex-col justify-between lg:col-span-7"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.11em]">
                <span className="inline-flex items-center gap-2 rounded-full border border-star-border bg-star-soft px-3 py-1 text-star">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-star opacity-70" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-star" />
                  </span>
                  <span>Next Coordinate</span>
                </span>
                <span className="hidden text-muted sm:inline">
                  27.8974° N, 78.0880° E · <span className="tabular-nums text-ink">{istTime}</span> IST
                </span>
              </div>

              <h2 className="mt-5 font-display text-[2.25rem] font-bold leading-[1.03] tracking-tight text-ink sm:text-5xl lg:text-[56px]">
                Let&apos;s build something{' '}
                <span className="text-accent">useful.</span>
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
                Open to SWE / AI internships, geospatial &amp; vision research collaborations, and hands-on team builds.
                <span className="mt-1 block font-mono text-[10.5px] uppercase tracking-[0.08em] text-star sm:hidden">
                  Aligarh, IN · {istTime} IST
                </span>
              </p>
            </div>

            {/* Interactive Primary Action Dock */}
            <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center">
              <div className="flex min-w-0 items-center gap-2">
                <motion.button
                  type="button"
                  whileHover={{ y: -2, scale: 1.01 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleCopyEmail}
                  style={{ boxShadow: 'var(--shadow-accent)' }}
                  className="inline-flex min-h-[44px] min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-accent px-4 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover sm:flex-initial sm:px-5"
                  title="Click to copy email address"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {copied ? (
                      <motion.span
                        key="copied"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="inline-flex items-center gap-2"
                      >
                        <Check className="h-4 w-4" />
                        <span>Copied email!</span>
                      </motion.span>
                    ) : (
                      <motion.span
                        key="mail"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="inline-flex items-center gap-2"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        <span className="truncate">{SITE.email}</span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>

                <motion.a
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  href={`mailto:${SITE.email}`}
                  aria-label="Open mail client"
                  title="Open in mail app"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line-strong bg-surface text-ink transition-colors hover:border-accent hover:text-accent"
                >
                  <Mail className="h-4 w-4" />
                </motion.a>
              </div>

              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} className="w-full sm:w-auto">
                <Link
                  to="/contact"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-accent-border bg-surface/80 px-5 py-2.5 text-sm font-medium text-accent transition-colors hover:border-accent hover:bg-accent-soft sm:w-auto"
                >
                  <span>Contact form</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </motion.div>
            </div>
          </motion.div>

          {/* Right 5 Cols: Interactive Launchpad Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.48, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            onMouseMove={handleCardMove}
            style={{ boxShadow: 'var(--shadow-card)' }}
            className="group/dock relative flex flex-col justify-between overflow-hidden rounded-[26px] border border-line-strong bg-surface/90 p-5 backdrop-blur-md sm:p-6 lg:col-span-5"
          >
            {/* Cursor spotlight */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/dock:opacity-100"
              style={{
                background:
                  'radial-gradient(340px circle at var(--fmx, 50%) var(--fmy, 50%), var(--star-soft), transparent 68%)',
              }}
            />

            <div className="relative z-10">
              <div className="flex items-center justify-between gap-2 pb-4">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                  <Sparkles className="h-3 w-3 text-accent" />
                  <span>Quick Channels</span>
                </span>
                <button
                  type="button"
                  onClick={onOpenTerminal}
                  title="Open shell (or press `)"
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-soft px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-muted transition hover:border-accent-border hover:text-accent"
                >
                  <Terminal className="h-3 w-3" />
                  <span>Shell (`)</span>
                </button>
              </div>

              {/* 2×2 Interactive Channel Grid */}
              <div className="grid grid-cols-2 gap-2.5">
                <motion.a
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.97 }}
                  href={SITE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub profile"
                  className="group/tile flex min-h-[76px] flex-col justify-between rounded-2xl border border-line bg-surface-soft/80 p-3.5 transition-colors hover:border-accent-border hover:bg-surface-soft"
                >
                  <div className="flex items-center justify-between">
                    <Github className="h-4 w-4 text-ink transition-colors group-hover/tile:text-accent" />
                    <ArrowUpRight className="h-3.5 w-3.5 text-muted transition-transform group-hover/tile:translate-x-0.5 group-hover/tile:-translate-y-0.5 group-hover/tile:text-accent" />
                  </div>
                  <div>
                    <p className="font-display text-sm font-semibold text-ink">GitHub</p>
                    <p className="truncate font-mono text-[9.5px] text-muted">@{SITE.githubHandle}</p>
                  </div>
                </motion.a>

                <motion.a
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.97 }}
                  href={SITE.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn profile"
                  className="group/tile flex min-h-[76px] flex-col justify-between rounded-2xl border border-line bg-surface-soft/80 p-3.5 transition-colors hover:border-star-border hover:bg-surface-soft"
                >
                  <div className="flex items-center justify-between">
                    <Linkedin className="h-4 w-4 text-ink transition-colors group-hover/tile:text-star" />
                    <ArrowUpRight className="h-3.5 w-3.5 text-muted transition-transform group-hover/tile:translate-x-0.5 group-hover/tile:-translate-y-0.5 group-hover/tile:text-star" />
                  </div>
                  <div>
                    <p className="font-display text-sm font-semibold text-ink">LinkedIn</p>
                    <p className="truncate font-mono text-[9.5px] text-muted">Connect</p>
                  </div>
                </motion.a>

                <motion.div whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    to="/projects"
                    className="group/tile flex min-h-[76px] flex-col justify-between rounded-2xl border border-line bg-surface-soft/80 p-3.5 transition-colors hover:border-star-border hover:bg-surface-soft"
                  >
                    <div className="flex items-center justify-between">
                      <Compass className="h-4 w-4 text-ink transition-colors group-hover/tile:text-star" />
                      <ArrowUpRight className="h-3.5 w-3.5 text-muted transition-transform group-hover/tile:translate-x-0.5 group-hover/tile:-translate-y-0.5 group-hover/tile:text-star" />
                    </div>
                    <div>
                      <p className="font-display text-sm font-semibold text-ink">Projects</p>
                      <p className="truncate font-mono text-[9.5px] text-muted">Map &amp; builds</p>
                    </div>
                  </Link>
                </motion.div>

                <motion.div whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    to="/resume"
                    className="group/tile flex min-h-[76px] flex-col justify-between rounded-2xl border border-line bg-surface-soft/80 p-3.5 transition-colors hover:border-accent-border hover:bg-surface-soft"
                  >
                    <div className="flex items-center justify-between">
                      <FileText className="h-4 w-4 text-ink transition-colors group-hover/tile:text-accent" />
                      <ArrowUpRight className="h-3.5 w-3.5 text-muted transition-transform group-hover/tile:translate-x-0.5 group-hover/tile:-translate-y-0.5 group-hover/tile:text-accent" />
                    </div>
                    <div>
                      <p className="font-display text-sm font-semibold text-ink">Resume</p>
                      <p className="truncate font-mono text-[9.5px] text-muted">CV &amp; 1-page PDF</p>
                    </div>
                  </Link>
                </motion.div>
              </div>
            </div>

            {/* Bottom compact route row + Back to top */}
            <div className="relative z-10 mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
              <nav aria-label="Footer quick links" className="flex flex-wrap items-center gap-3 font-mono text-[10.5px] uppercase tracking-[0.07em] text-muted">
                <Link to="/about" className="transition-colors hover:text-accent">About</Link>
                <Link to="/life" className="transition-colors hover:text-accent">Me</Link>
                <Link to="/music" className="transition-colors hover:text-accent">Music</Link>
              </nav>

              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.94 }}
                onClick={scrollToTop}
                className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ink transition hover:border-accent hover:text-accent"
              >
                <span>Top</span>
                <ArrowUp className="h-3 w-3" />
              </motion.button>
            </div>
          </motion.div>
        </div>

        {/* Clean grounded colophon bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-2 border-t border-line pt-6 text-center font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted sm:flex-row sm:text-left">
          <span>
            © {new Date().getFullYear()} {SITE.name} · {SITE.location}
          </span>
          <span>Built with React, TypeScript &amp; Tailwind CSS.</span>
        </div>
      </div>
    </footer>
  );
}
