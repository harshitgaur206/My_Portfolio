import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  Clock,
  Headphones,
  Sparkles,
  X,
} from 'lucide-react';
import { SectionLabel } from '../components/SectionLabel';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { UniverseLandingStage } from '../components/life/UniverseLandingStage';
import { LifeLoadingScreen } from '../components/life/LifeLoadingScreen';
import { InteractiveEarthGlobe } from '../components/life/InteractiveEarthGlobe';
import { LadakhBikeGame } from '../components/life/LadakhBikeGame';
import { PeacefulMusicBoy } from '../components/life/PeacefulMusicBoy';
import { SpotifyTrackCard } from '../components/life/SpotifyTrackCard';
import { NowPlayingDiscCard } from '../components/life/NowPlayingDiscCard';
import { FLOATING_MUSIC_SYMBOLS, SPOTIFY_TRACKS } from '../content/music';
import { useSpotifyTurntable } from '../hooks/useSpotifyTurntable';

const PREVIEW_TRACKS = SPOTIFY_TRACKS.slice(0, 4);

/* -------------------------------------------------------------------------- */
/*  Data: Curiosity Prompts, Blogs & Music Tracks                             */
/* -------------------------------------------------------------------------- */

const CURIOSITY_QUESTIONS = [
  {
    id: 'orbits',
    q: 'Why do orbits feel like good code?',
    a: 'Small, clean impulses at the right point in a loop reshape the entire trajectory — zero brute force required.',
  },
  {
    id: 'pixels',
    q: 'Can looking up teach us to look down?',
    a: 'Yes. The same optics that track distant stars let satellites measure surface heat across the Indo-Gangetic Plain.',
  },
  {
    id: 'music',
    q: 'Why do quiet melodies unlock focus?',
    a: 'Wordless loops calm the inner narrator, turning complex bugs and long nights into a gentle rhythm.',
  },
  {
    id: 'scale',
    q: 'How small is too small to care?',
    a: 'We sit dead-center between quarks and quasars — curiosity is how something tiny maps something infinite.',
  },
] as const;

type BlogCategory = 'All' | 'Space' | 'Tech' | 'Reflections';

interface BlogPost {
  id: string;
  title: string;
  category: Exclude<BlogCategory, 'All'>;
  readTime: string;
  date: string;
  excerpt: string;
  content: string[];
  tags: string[];
}

const BLOG_POSTS: BlogPost[] = [
  {
    id: 'quiet-mechanics-of-orbits',
    title: 'Why Orbital Mechanics Feels Like Good Software',
    category: 'Space',
    readTime: '4 min read',
    date: 'Draft · 2026',
    excerpt: 'Small impulses at the right point in a loop change the entire trajectory — in orbits and in engineering.',
    tags: ['Astronomy', 'Systems', 'Notes'],
    content: [
      'When you first learn about orbital transfers, the counter-intuitive part is how little energy you spend at the wrong moment versus the right one. A small burn at perigee reshapes the opposite side of the ellipse.',
      'Good engineering works the same way. Fixing a single bottleneck in a camera pipeline, picking the right data structure, or keeping a UI clean removes ten downstream workarounds.',
      'Looking up at clear skies reminds me to slow down, trust the math, and design things meant to keep running long after you let go.',
    ],
  },
  {
    id: 'late-night-music-and-focus',
    title: 'The Soundtracks Behind My Late-Night Builds',
    category: 'Reflections',
    readTime: '3 min read',
    date: 'Draft · 2026',
    excerpt: 'How instrumental loops, lo-fi textures, and ambient synths shape my pace while debugging or writing.',
    tags: ['Music', 'Workflow', 'Personal'],
    content: [
      'Different tasks ask for different tempos. Architecture sketches and reading papers love slow, airy ambient chords without lyrics competing for the language center of the brain.',
      'When it is time to push through UI polish or solder a board late into the night, a steady percussive lo-fi groove keeps the momentum calm and consistent.',
      'I am planning to keep updating this shelf with honest essays, favorite album breakdowns, and field notes from building and stargazing.',
    ],
  },
  {
    id: 'from-rooftop-to-remote-sensing',
    title: 'From Rooftop Stargazing to Looking Back at Earth',
    category: 'Tech',
    readTime: '5 min read',
    date: 'Draft · 2026',
    excerpt: 'Connecting curiosity about telescopes and night skies with remote sensing, satellites, and geospatial ML.',
    tags: ['Geospatial', 'Satellites', 'Learning'],
    content: [
      'Astronomy starts by looking up — tracing constellations, waiting for clear air after rain, and wondering how far away the light actually traveled.',
      'Working with satellite datasets and remote sensing flips that lens back toward Earth: measuring land surface temperature, tracking urban heat, and turning raw spectral bands into readable maps.',
      'This blog section is my home for notes that bridge both worlds — simple, curious, and written without jargon for the sake of jargon.',
    ],
  },
];

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

export function LifePage() {
  useDocumentTitle(
    'Life Apart From Work — Harshit Gaur',
    'An interactive universe of curiosity, galaxies, Earth orbits, astronomy, field notes, and late-night soundtracks.'
  );

  const [activeQuestionId, setActiveQuestionId] = useState<string>(CURIOSITY_QUESTIONS[0].id);
  const [showLoader, setShowLoader] = useState<boolean>(() =>
    typeof window !== 'undefined' ? !window.location.hash : true
  );

  // Blogs state
  const [blogFilter, setBlogFilter] = useState<BlogCategory>('All');
  const [openPost, setOpenPost] = useState<BlogPost | null>(null);
  const [readProgress, setReadProgress] = useState(0);
  const modalRef = useRef<HTMLDivElement>(null);

  // Theme sync for Spotify embed cards
  const [isDarkTheme, setIsDarkTheme] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.documentElement.getAttribute('data-theme') !== 'light' : true
  );
  const turntable = useSpotifyTurntable(PREVIEW_TRACKS);

  useEffect(() => {
    const sync = () => {
      setIsDarkTheme(document.documentElement.getAttribute('data-theme') !== 'light');
    };
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    return () => obs.disconnect();
  }, []);

  const filteredPosts = useMemo(() => {
    if (blogFilter === 'All') return BLOG_POSTS;
    return BLOG_POSTS.filter((p) => p.category === blogFilter);
  }, [blogFilter]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenPost(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    setReadProgress(0);
  }, [openPost]);

  const handleModalScroll = () => {
    const el = modalRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    setReadProgress(max <= 0 ? 1 : Math.min(1, el.scrollTop / max));
  };

  const activeQuestion =
    CURIOSITY_QUESTIONS.find((q) => q.id === activeQuestionId) ?? CURIOSITY_QUESTIONS[0];

  return (
    <div className="relative isolate bg-bg pb-24">
      {showLoader && <LifeLoadingScreen onComplete={() => setShowLoader(false)} />}
      {/* ==================================================================== */}
      {/* HERO: Unified Galaxy Landing Stage (4 repos combined)                */}
      {/* ==================================================================== */}
      <UniverseLandingStage />

      {/* All lower sections float cleanly at z-10 above the scattering starfield */}
      <div className="relative z-10">

      {/* ==================================================================== */}
      {/* SECTION 01: INTERACTIVE 3D DOTTED EARTH GLOBE                        */}
      {/* ==================================================================== */}
      <section id="globe" className="container-star scroll-mt-24 pt-20 md:pt-24">
        <div className="mb-8">
          <SectionLabel index="01" label="Wish List · World" />
          <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Places I Want to Visit
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">
            Anchored at Aligarh (★ Main), with great-circle routes radiating across all 7 continents — Prague,
            Edinburgh, Munich, Berlin, Bengaluru, Tokyo, New York, Miami, Rio, Cape Town, Sydney, and Antarctica.
          </p>
        </div>

        <InteractiveEarthGlobe />
      </section>

      {/* ==================================================================== */}
      {/* SECTION 02: LADAKH RIDE — Full-Bleed Faded Flags & Bike Game         */}
      {/* ==================================================================== */}
      <section id="ladakh" className="scroll-mt-24 pt-24">
        <div className="container-star mb-6">
          <SectionLabel index="02" label="Road Trip · Ladakh" />
          <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Ride Through the Passes
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">
            Fluttering OM · MA · NI · PADME · HUM prayer flags strung across the high Himalayas — hit Space, ↑, or tap
            to jump rocks, mani cairns, and yaks from Leh to Khardung La &amp; Hanle.
          </p>
        </div>

        <LadakhBikeGame />
      </section>

      {/* ==================================================================== */}
      {/* SECTION 03: CURIOSITY WALL & FIELD NOTES (BLOGS)                     */}
      {/* ==================================================================== */}
      <section id="blogs" className="container-star scroll-mt-24 pt-24">
        {/* Playful Curiosity Question Selector */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          style={{ boxShadow: 'var(--shadow-card)' }}
          className="mb-14 overflow-hidden rounded-[26px] border border-accent-border/60 bg-surface p-5 sm:p-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.11em] text-accent">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Questions I Keep Chasing</span>
            </span>
            <span className="font-mono text-[10px] text-muted">Tap a question to flip the note</span>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {CURIOSITY_QUESTIONS.map((item) => {
              const active = item.id === activeQuestionId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveQuestionId(item.id)}
                  className={`rounded-full border px-3.5 py-1.5 text-left text-xs font-medium transition sm:text-[13px] ${
                    active
                      ? 'border-accent bg-accent text-accent-ink'
                      : 'border-line bg-surface-soft text-muted hover:border-accent-border hover:text-ink'
                  }`}
                >
                  {item.q}
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.p
              key={activeQuestion.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24 }}
              className="mt-5 max-w-3xl border-l-2 border-star pl-4 font-display text-lg font-medium leading-relaxed text-ink sm:text-xl"
            >
              “{activeQuestion.a}”
            </motion.p>
          </AnimatePresence>
        </motion.div>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <SectionLabel index="03" label="Blogs & Notes" />
            <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Writing &amp; Field Notes
            </h2>
            <p className="mt-2 max-w-xl text-sm text-muted sm:text-base">
              Short essays on space, systems, music, and things worth slowing down to understand. Click any note to read.
            </p>
          </div>

          {/* Animated Category Filter Tabs */}
          <div className="inline-flex w-fit flex-wrap items-center gap-1 rounded-full border border-line bg-surface p-1">
            {(['All', 'Space', 'Tech', 'Reflections'] as const).map((cat) => {
              const active = blogFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setBlogFilter(cat)}
                  className={`relative rounded-full px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.06em] transition-colors ${
                    active ? 'text-accent-ink' : 'text-muted hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="life-blog-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-accent"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filteredPosts.map((post, idx) => (
              <motion.article
                key={post.id}
                layout
                initial={{ opacity: 0, y: 20, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                whileHover={{ y: -5 }}
                onClick={() => setOpenPost(post)}
                style={{ boxShadow: 'var(--shadow-card)' }}
                className="group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-[24px] border border-line bg-surface p-6 transition-colors hover:border-accent/55"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-accent to-star transition-transform duration-300 group-hover:scale-x-100"
                />

                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.08em]">
                    <span className="rounded-full border border-accent-border bg-accent-soft px-2.5 py-0.5 text-accent">
                      {post.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-muted">
                      <Clock className="h-3 w-3" />
                      <span>{post.readTime}</span>
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-lg font-bold leading-snug text-ink transition-colors group-hover:text-accent">
                    {post.title}
                  </h3>
                  <p className="mt-2.5 text-xs leading-relaxed text-muted sm:text-[13px]">{post.excerpt}</p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {post.tags.slice(0, 2).map((t) => (
                      <span key={t} className="font-mono text-[9.5px] uppercase tracking-[0.06em] text-muted">
                        #{t}
                      </span>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.06em] text-accent">
                    <span>Read</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      </section>

      {/* ==================================================================== */}
      {/* SECTION 04: MUSIC — Fits cleanly on one screen with particle notes   */}
      {/* ==================================================================== */}
      <section id="music" className="relative flex min-h-[calc(100svh-4.5rem)] flex-col justify-center scroll-mt-20 py-14">
        {/* Ambient Floating Musical Particle Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {FLOATING_MUSIC_SYMBOLS.map((sym, i) => (
            <motion.span
              key={i}
              initial={{ y: 0, x: 0, opacity: 0, rotate: -10 }}
              animate={{
                y: [0, -sym.rise * 0.55, -sym.rise],
                x: [0, sym.drift, sym.drift * 0.35],
                opacity: [0, 0.95, 0.72, 0],
                rotate: [-10, i % 2 === 0 ? 14 : -14, 4],
              }}
              transition={{
                duration: sym.dur,
                delay: sym.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              style={{
                left: sym.left,
                bottom: sym.bottom,
                fontSize: sym.size,
              }}
              className={`absolute font-serif font-semibold leading-none drop-shadow-[0_1px_1px_rgba(0,0,0,0.12)] select-none ${sym.color}`}
            >
              {sym.glyph}
            </motion.span>
          ))}
        </div>

        <div className="container-star relative z-10 w-full">
          <SectionLabel index="04" label="Music & Quiet Hours" />
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Who am I without my music taste
              </h2>
              <p className="mt-1.5 max-w-xl text-sm text-muted">
                Five tracks on heavy rotation — put the headphones on, pick a mood, and hit play.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.1em] text-accent">
              <Headphones className="h-3.5 w-3.5" />
              <span>Spotify Shelf</span>
            </span>
          </div>

          {/* Split Layout: Open Peaceful Boy Illustration + Artistic Staggered 4-Track Preview */}
          <div className="mt-6 grid items-center gap-6 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto w-full max-w-[330px] lg:col-span-5 lg:max-w-[350px]"
            >
              <PeacefulMusicBoy />
            </motion.div>

            <div className="lg:col-span-7">
              <div className="grid items-start gap-4 sm:grid-cols-2">
                {PREVIEW_TRACKS.map((track, idx) => {
                  const tilts = [-1.1, 0.9, 0.8, -1.0];
                  const offsets = ['', 'sm:mt-5', 'sm:-mt-1', 'sm:mt-4'];
                  return (
                    <SpotifyTrackCard
                      key={track.id}
                      trackId={track.id}
                      si={track.si}
                      index={idx}
                      isDarkTheme={isDarkTheme}
                      variant="compact"
                      tilt={tilts[idx]}
                      isActive={turntable.activeTrack?.id === track.id}
                      isPlaying={turntable.activeTrack?.id === track.id && turntable.isPlaying}
                      onActivate={turntable.handleActivate}
                      onControllerReady={turntable.handleControllerReady}
                      onPlaybackUpdate={turntable.handlePlaybackUpdate}
                      className={offsets[idx]}
                    />
                  );
                })}
              </div>

              <div className="mt-6 flex items-center justify-center sm:justify-end">
                <Link
                  to="/music"
                  className="inline-flex items-center gap-1.5 rounded-full bg-accent px-6 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-accent-ink shadow-md transition hover:scale-[1.03]"
                >
                  <span>More</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Bottom Return Link */}
          <div className="mt-8 flex justify-center">
            <Link
              to="/about"
              className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-6 py-2 font-mono text-xs uppercase tracking-[0.08em] text-ink transition hover:border-accent hover:text-accent"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to About</span>
            </Link>
          </div>
        </div>
      </section>

      </div>

      {/* ==================================================================== */}
      {/* Interactive Blog Reader Modal (with live reading progress bar)       */}
      {/* ==================================================================== */}
      <AnimatePresence>
        {openPost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpenPost(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          >
            <motion.div
              ref={modalRef}
              onScroll={handleModalScroll}
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 20 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[88svh] w-full max-w-2xl overflow-y-auto rounded-[24px] border border-line-strong bg-surface p-5 shadow-2xl sm:rounded-[28px] sm:p-8"
            >
              {/* Reading Progress Bar */}
              <div className="pointer-events-none sticky top-0 -mx-6 -mt-6 mb-6 h-[3px] overflow-hidden bg-line sm:-mx-8 sm:-mt-8">
                <div
                  style={{ width: `${Math.max(8, readProgress * 100)}%` }}
                  className="h-full bg-gradient-to-r from-accent to-star transition-[width] duration-150"
                />
              </div>

              <button
                type="button"
                onClick={() => setOpenPost(null)}
                aria-label="Close article"
                className="absolute top-5 right-5 inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface-soft text-muted transition hover:border-accent hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.08em]">
                <span className="rounded-full border border-accent-border bg-accent-soft px-2.5 py-0.5 text-accent">
                  {openPost.category}
                </span>
                <span className="text-muted">{openPost.readTime}</span>
                <span className="text-muted">· {openPost.date}</span>
              </div>

              <h3 className="mt-4 pr-8 font-display text-2xl font-bold leading-tight text-ink sm:text-3xl">
                {openPost.title}
              </h3>

              <div className="mt-6 space-y-4 border-t border-line pt-6 text-sm leading-[1.85] text-muted sm:text-[15px]">
                {openPost.content.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Popped Separate "Now Playing" Rotating Disc Card */}
      <NowPlayingDiscCard
        track={turntable.activeTrack}
        isPlaying={turntable.isPlaying}
        positionMs={turntable.positionMs}
        durationMs={turntable.durationMs}
        onTogglePlay={turntable.togglePlay}
        onSeek={turntable.seekTo}
        onPrev={turntable.prevTrack}
        onNext={turntable.nextTrack}
        onClose={turntable.close}
      />
    </div>
  );
}
