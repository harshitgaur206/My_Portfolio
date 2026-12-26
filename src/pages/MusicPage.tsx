import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Disc3, Headphones } from 'lucide-react';
import { SectionLabel } from '../components/SectionLabel';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { PeacefulMusicBoy } from '../components/life/PeacefulMusicBoy';
import { SpotifyTrackCard } from '../components/life/SpotifyTrackCard';
import { NowPlayingDiscCard } from '../components/life/NowPlayingDiscCard';
import { FLOATING_MUSIC_SYMBOLS, SPOTIFY_TRACKS } from '../content/music';
import { useSpotifyTurntable } from '../hooks/useSpotifyTurntable';

interface CollageItem {
  trackIdx: number;
  variant: 'tall' | 'compact';
  tilt: number;
}

// Artistic staggered masonry columns — no two cards share the same horizontal line
const COLLAGE_COLUMNS: { offsetClass: string; items: CollageItem[] }[] = [
  {
    offsetClass: 'lg:pt-0',
    items: [
      { trackIdx: 0, variant: 'tall', tilt: -1.1 },
      { trackIdx: 3, variant: 'compact', tilt: 0.9 },
      { trackIdx: 6, variant: 'tall', tilt: -0.7 },
      { trackIdx: 9, variant: 'compact', tilt: 1.0 },
    ],
  },
  {
    offsetClass: 'lg:pt-16',
    items: [
      { trackIdx: 1, variant: 'compact', tilt: 0.8 },
      { trackIdx: 4, variant: 'tall', tilt: -0.9 },
      { trackIdx: 7, variant: 'compact', tilt: 1.1 },
      { trackIdx: 10, variant: 'tall', tilt: -0.6 },
    ],
  },
  {
    offsetClass: 'lg:pt-7',
    items: [
      { trackIdx: 2, variant: 'tall', tilt: 0.9 },
      { trackIdx: 5, variant: 'tall', tilt: -1.0 },
      { trackIdx: 8, variant: 'compact', tilt: 0.7 },
      { trackIdx: 11, variant: 'compact', tilt: -0.8 },
    ],
  },
];

/**
 * Dedicated Music page displaying curated Spotify tracks arranged in an
 * artistic staggered collage over crisp floating musical symbol particles.
 */
export function MusicPage() {
  useDocumentTitle(
    'Music & Rotation — Harshit Gaur',
    'Curated tracks on heavy rotation — late-night builds, rooftop stargazing, and quiet hours.'
  );

  const [isDarkTheme, setIsDarkTheme] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.documentElement.getAttribute('data-theme') !== 'light' : true
  );
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const turntable = useSpotifyTurntable(SPOTIFY_TRACKS);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const sync = () => {
      setIsDarkTheme(document.documentElement.getAttribute('data-theme') !== 'light');
    };
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    return () => obs.disconnect();
  }, []);

  return (
    <div className="relative min-h-[100svh] overflow-hidden bg-bg pt-24 pb-20 sm:pt-24 sm:pb-24">
      {/* Crisp Floating Musical Symbols Particle Field */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {FLOATING_MUSIC_SYMBOLS.slice(0, isMobileViewport ? 18 : 44).map((sym, i) => (
          <motion.span
            key={i}
            initial={{ y: 0, x: 0, opacity: 0, rotate: -10 }}
            animate={{
              y: [0, -sym.rise * 0.55, -sym.rise],
              x: [0, sym.drift, sym.drift * 0.35],
              opacity: [0, 1, 0.8, 0],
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

      <div className="container-star relative z-10">
        {/* Top Back Navigation */}
        <Link
          to="/life#music"
          className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/75 px-4 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted backdrop-blur-sm transition hover:border-accent hover:text-accent"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Life</span>
        </Link>

        {/* Hero Split: Title & Meta + Open Peaceful Boy */}
        <div className="mt-8 grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionLabel index="♪" label="Soundtrack · Full Shelf" />
            <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl">
              Who am I without my music taste
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
              The tracks that keep late-night builds, rooftop stargazing, and long quiet hours in rhythm. Tap the
              listener beside you for a note burst, and press play on anything below.
            </p>
            <p className="mt-2.5 max-w-xl text-xs leading-relaxed text-muted/85">
              One song plays at a time and stays synced to the Now Playing disc. Tip: Spotify plays full tracks here
              when you&apos;re signed in to Spotify in this browser (otherwise Spotify limits embeds to 30s previews).
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3 font-mono text-[10.5px] uppercase tracking-[0.09em]">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-border bg-accent-soft px-3 py-1 text-accent">
                <Headphones className="h-3.5 w-3.5" />
                <span>Curated Picks</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/75 px-3 py-1 text-muted">
                <Disc3 className="h-3.5 w-3.5 text-star" />
                <span>Spotify Shelf</span>
              </span>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto w-full max-w-[390px] lg:col-span-5 lg:max-w-[445px]"
          >
            <PeacefulMusicBoy />
          </motion.div>
        </div>

        {/* Artistic Staggered Collage — Organic Heights, Offsets & Subtle Tilts */}
        <div className="mt-14 grid items-start gap-7 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {COLLAGE_COLUMNS.map((col, colIdx) => (
            <div key={colIdx} className={`flex flex-col gap-7 ${col.offsetClass}`}>
              {col.items.map((item) => {
                const track = SPOTIFY_TRACKS[item.trackIdx];
                return (
                  <SpotifyTrackCard
                    key={track.id}
                    trackId={track.id}
                    si={track.si}
                    index={item.trackIdx}
                    isDarkTheme={isDarkTheme}
                    variant={item.variant}
                    tilt={item.tilt}
                    isActive={turntable.activeTrack?.id === track.id}
                    isPlaying={turntable.activeTrack?.id === track.id && turntable.isPlaying}
                    onActivate={turntable.handleActivate}
                    onControllerReady={turntable.handleControllerReady}
                    onPlaybackUpdate={turntable.handlePlaybackUpdate}
                  />
                );
              })}
            </div>
          ))}
        </div>

        {/* Bottom Return Link */}
        <div className="mt-16 flex justify-center">
          <Link
            to="/life#music"
            className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-6 py-2.5 font-mono text-xs uppercase tracking-[0.08em] text-ink transition hover:border-accent hover:text-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Life</span>
          </Link>
        </div>
      </div>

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
