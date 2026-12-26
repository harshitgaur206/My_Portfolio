import { ReactNode, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ExternalLink, Mic, Sparkles } from 'lucide-react';
import { SITE } from '../content/site';
import { SectionLabel } from './SectionLabel';
import { Reveal } from './Reveal';

interface SpotlightCardProps {
  id: string;
  activeHover: string | null;
  onHoverChange: (id: string | null) => void;
  expanded: boolean;
  onToggleExpand: () => void;
  accentBorder?: boolean;
  className?: string;
  children: ReactNode;
  extra: ReactNode;
}

function QrTexture({
  seed,
  scanning,
  spot,
}: {
  seed: string;
  scanning: boolean;
  spot: { x: number; y: number };
}) {
  // Unique phase offset per card so each card reveals a different crop of the QR texture
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const tileW = 240;
  const tileH = 120; // exact 2:1 ratio of public/images/qr-texture.png (612x306)
  const offsetX = Math.abs(h) % tileW;
  const offsetY = Math.abs(h >> 8) % tileH;

  // Subtle cursor-driven parallax drift (±12px clamped within -inset-6 buffer)
  const px = ((spot.x - 50) / 50) * -12;
  const py = ((spot.y - 50) / 50) * -12;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-300"
      style={{ opacity: scanning ? 0.08 : 0 }}
    >
      <div
        className="absolute -inset-6 transition-transform duration-150 ease-out"
        style={{ transform: `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)` }}
      >
        <div
          className="animate-qr-drift"
          style={{
            width: `calc(100% + ${tileW}px)`,
            height: `calc(100% + ${tileH}px)`,
            backgroundColor: 'var(--accent)',
            maskImage: "url('/images/qr-texture.png')",
            WebkitMaskImage: "url('/images/qr-texture.png')",
            maskRepeat: 'repeat',
            WebkitMaskRepeat: 'repeat',
            maskSize: `${tileW}px ${tileH}px`,
            WebkitMaskSize: `${tileW}px ${tileH}px`,
            maskPosition: `${offsetX}px ${offsetY}px`,
            WebkitMaskPosition: `${offsetX}px ${offsetY}px`,
            animationPlayState: scanning ? 'running' : 'paused',
          }}
        />
      </div>
    </div>
  );
}

function SpotlightCard({
  id,
  activeHover,
  onHoverChange,
  expanded,
  onToggleExpand,
  accentBorder = false,
  className = '',
  children,
  extra,
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const isDimmed = activeHover !== null && activeHover !== id;

  const handleMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = cardRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = el.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const nx = px / rect.width;
    const ny = py / rect.height;

    setSpot({ x: nx * 100, y: ny * 100, active: true });
    setTilt({
      rx: (0.5 - ny) * 9.5,
      ry: (nx - 0.5) * 9.5,
    });
  };

  const handleEnter = () => {
    onHoverChange(id);
  };

  const handleLeave = () => {
    onHoverChange(null);
    setSpot((s) => ({ ...s, active: false }));
    setTilt({ rx: 0, ry: 0 });
  };

  const handleClick = (e: React.MouseEvent<HTMLElement>) => {
    // Allow internal links/buttons to navigate normally without toggling drawer
    if ((e.target as HTMLElement).closest('a, button')) return;
    onToggleExpand();
  };

  const isScanning = spot.active;

  return (
    <div
      style={{ perspective: '950px' }}
      className={`relative h-full transition-[z-index] ${isScanning ? 'z-30' : 'z-10'} ${className}`}
    >
      <article
        ref={cardRef}
        data-scan-card={id.toUpperCase()}
        onPointerMove={handleMove}
        onPointerEnter={handleEnter}
        onPointerLeave={handleLeave}
        onClick={handleClick}
        style={{
          transform: isScanning
            ? `scale(1.038) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`
            : 'scale(1) rotateX(0deg) rotateY(0deg)',
          opacity: isDimmed ? 0.62 : 1,
          boxShadow: isScanning ? 'var(--shadow-card), 0 0 0 1px var(--accent-border)' : 'none',
          transition: isScanning
            ? 'transform 0.1s ease-out, opacity 0.2s ease, border-color 0.2s ease, box-shadow 0.22s ease'
            : 'transform 0.42s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.22s ease, border-color 0.2s ease, box-shadow 0.25s ease',
        }}
        className={`group/spot relative flex h-full cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border bg-surface p-5 sm:p-6 ${
          isScanning
            ? 'border-accent'
            : accentBorder
            ? 'border-accent-border'
            : 'border-line'
        }`}
      >
        {/* Hover-only full-card moving QR texture */}
        <QrTexture seed={id} scanning={isScanning} spot={spot} />

        {/* Soft translucent alternating optical scanline (up -> down -> up) */}
        {isScanning && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 opacity-22"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(to bottom, transparent 0px, transparent 6px, var(--accent-soft) 7px)',
              }}
            />
            <div
              aria-hidden="true"
              className="animate-card-scan pointer-events-none absolute inset-0 z-20"
            >
              <div
                className="h-[1px] w-full opacity-50"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, var(--accent) 50%, transparent 100%)',
                  boxShadow: '0 0 8px var(--accent-soft)',
                }}
              />
            </div>
          </>
        )}

        {/* Cursor-tracking radial spotlight glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: spot.active ? 1 : 0,
            background: `radial-gradient(340px circle at ${spot.x}% ${spot.y}%, var(--accent-soft), transparent 68%)`,
          }}
        />

        {/* Snapping optical viewfinder corner brackets on hover */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-2 z-20 transition-all duration-200 ${
            isScanning || expanded ? 'scale-100 opacity-100' : 'scale-[1.03] opacity-0'
          }`}
        >
          <span className="absolute top-0 left-0 h-3.5 w-3.5 border-t-2 border-l-2 border-accent" />
          <span className="absolute top-0 right-0 h-3.5 w-3.5 border-t-2 border-r-2 border-accent" />
          <span className="absolute bottom-0 left-0 h-3.5 w-3.5 border-b-2 border-l-2 border-accent" />
          <span className="absolute right-0 bottom-0 h-3.5 w-3.5 border-r-2 border-b-2 border-accent" />
        </span>

        {/* Subtle inner parallax shift gives physical 3D depth on tilt */}
        <div
          className="relative z-10 flex h-full flex-col justify-between transition-transform duration-150 ease-out"
          style={{
            transform: isScanning
              ? `translate3d(${(tilt.ry * 0.45).toFixed(1)}px, ${(-tilt.rx * 0.45).toFixed(1)}px, 0)`
              : 'translate3d(0, 0, 0)',
          }}
        >
          {children}

          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={onToggleExpand}
              aria-expanded={expanded}
              className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted transition-colors hover:text-accent"
            >
              {expanded ? 'Hide note −' : 'Read note +'}
            </button>
          </div>

          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="overflow-hidden"
              >
                <div className="mt-3 rounded-xl border border-line bg-surface-soft/80 px-3.5 py-2.5 text-xs leading-relaxed text-ink/90">
                  {extra}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </article>
    </div>
  );
}

export function CommunityHighlight() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggle = (id: string) => setExpandedId((prev) => (prev === id ? null : id));

  return (
    <section id="community" className="mt-16 scroll-mt-24 border-t border-line pt-12">
      <Reveal>
        <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-end">
          <div>
            <SectionLabel index="04" label="Leadership" className="mb-2" />
            <h2 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-[34px]">
              Campus &amp; community
            </h2>
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
            Hover to tilt · Click any card for more
          </p>
        </div>
      </Reveal>

      {/* Diagonal Bento 2x2: VyomikX (7) + CodeChef (5) / Event Hosting (5) + Innoverse (7) */}
      <div className="mt-6 grid gap-4 md:grid-cols-12">
        {/* Top-Left BIG (7 cols): VyomikX */}
        <Reveal className="md:col-span-7">
          <SpotlightCard
            id="vyomikx"
            activeHover={hoveredId}
            onHoverChange={setHoveredId}
            expanded={expandedId === 'vyomikx'}
            onToggleExpand={() => toggle('vyomikx')}
            accentBorder
            extra={
              <p>
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-star">Quick note · </span>
                Architected with Next.js, TypeScript &amp; Tailwind CSS on Vercel; robotics arm driven by OpenCV hand
                tracking over Flask-SocketIO.
              </p>
            }
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-star">
                  <Sparkles className="h-3 w-3" />
                  <span>Featured · 01</span>
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-accent">
                  Software &amp; Web Architecture Lead
                </span>
              </div>

              <h3 className="mt-2.5 font-display text-2xl font-bold tracking-tight text-ink sm:text-[26px]">
                VyomikX, ZHCET (AMU)
              </h3>

              <p className="mt-2 text-sm leading-[1.65] text-muted">
                Built and maintain the live platform at <span className="text-ink">vyomikx.in</span> hosting open-hardware
                projects and outreach documentation. Contributed to a 5/6-DOF teach-repeat robotic arm, F450 quadcopter,
                and many featured projects while helping mentor <span className="font-medium text-ink">100+ school students</span>.
              </p>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={SITE.vyomikx}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-bg transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent hover:text-accent-ink"
                >
                  <span>vyomikx.in</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                <Link
                  to="/projects/vyomikx"
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink/75 px-4 py-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-ink transition-all duration-200 hover:-translate-y-0.5 hover:bg-ink hover:text-bg"
                >
                  <span>Case study</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
              <span className="font-mono text-[10.5px] font-semibold text-star tabular-nums">
                100+ MENTORED
              </span>
            </div>
          </SpotlightCard>
        </Reveal>

        {/* Top-Right MEDIUM (5 cols): CodeChef ZHCET */}
        <Reveal delay={0.05} className="md:col-span-5">
          <SpotlightCard
            id="codechef"
            activeHover={hoveredId}
            onHoverChange={setHoveredId}
            expanded={expandedId === 'codechef'}
            onToggleExpand={() => toggle('codechef')}
            extra={
              <p>
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-star">Focus · </span>
                Keeping contest announcements, chapter portals, and student onboarding clean and mobile-friendly.
              </p>
            }
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-star">
                  Web Developer
                </span>
                <span className="font-mono text-[11px] text-muted tabular-nums">02</span>
              </div>
              <h3 className="mt-2.5 font-display text-xl font-semibold text-ink sm:text-2xl">
                CodeChef ZHCET
              </h3>
              <p className="mt-2 text-sm leading-[1.65] text-muted">
                Developing and maintaining web platforms and event pages for the campus competitive programming chapter,
                keeping contest resources fast and easy to find.
              </p>
            </div>
            <p className="mt-4 border-t border-line pt-3 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
              Campus CP Chapter · AMU
            </p>
          </SpotlightCard>
        </Reveal>

        {/* Bottom-Left MEDIUM (5 cols): Event Hosting */}
        <Reveal delay={0.08} className="md:col-span-5">
          <SpotlightCard
            id="hosting"
            activeHover={hoveredId}
            onHoverChange={setHoveredId}
            expanded={expandedId === 'hosting'}
            onToggleExpand={() => toggle('hosting')}
            accentBorder
            extra={
              <p>
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-star">Strength · </span>
                Bridging speakers and audience smoothly — comfortable handling unscripted moments and technical Q&amp;A live.
              </p>
            }
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-star-border/70 bg-star-soft px-2.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.09em] text-star">
                  <Mic className="h-3 w-3 text-accent" />
                  <span>Event Hosting</span>
                </span>
                <span className="font-mono text-[11px] text-muted tabular-nums">03</span>
              </div>
              <h3 className="mt-3 font-display text-xl font-semibold text-ink sm:text-2xl">
                Aligarh Muslim University
              </h3>
              <p className="mt-2 text-sm leading-[1.65] text-muted">
                Hosted college technical events and student talks on stage — building sharp pacing, clear technical
                communication, and calm live Q&amp;A presence.
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
              <span>Stage Presence &amp; Speaking</span>
              <span className="h-1.5 w-1.5 rounded-full bg-accent/80 motion-safe:animate-pulse" aria-hidden="true" />
            </div>
          </SpotlightCard>
        </Reveal>

        {/* Bottom-Right BIG (7 cols): Innoverse Club */}
        <Reveal delay={0.1} className="md:col-span-7">
          <SpotlightCard
            id="innoverse"
            activeHover={hoveredId}
            onHoverChange={setHoveredId}
            expanded={expandedId === 'innoverse'}
            onToggleExpand={() => toggle('innoverse')}
            accentBorder
            extra={
              <p>
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-accent">Approach · </span>
                Biasing club activities toward hands-on workshops, real project demos, and mentoring younger cohorts.
              </p>
            }
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-accent">
                  Featured · 04
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-star">
                  Club Lead
                </span>
              </div>

              <h3 className="mt-2.5 font-display text-2xl font-bold tracking-tight text-ink sm:text-[26px]">
                Innoverse Club, ZHCET (AMU)
              </h3>

              <p className="mt-2 text-sm leading-[1.65] text-muted">
                Leading club initiatives, technical community sessions, and cross-year student collaboration at ZHCET.
                Focused on turning classroom CS concepts into collaborative builds, workshops, and peer-driven project
                teams that keep shipping.
              </p>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
              <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                Technical Community · Workshops · Peer Builds
              </span>
              <a
                href={SITE.innoverse}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-bg transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent hover:text-accent-ink"
              >
                <span>innoverseamu.in</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </SpotlightCard>
        </Reveal>
      </div>
    </section>
  );
}
