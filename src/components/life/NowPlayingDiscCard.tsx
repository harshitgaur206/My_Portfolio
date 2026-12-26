import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, Maximize2, Minimize2, Pause, Play, SkipBack, SkipForward, X } from 'lucide-react';
import type { SpotifyTrack } from '../../content/music';
import { fetchSpotifyTrackMeta, type SpotifyTrackMeta } from '../../lib/spotifyIframeApi';

function formatMs(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function VinylPlatter({
  size,
  isPlaying,
  rpm,
  meta,
  onTogglePlay,
}: {
  size: 'sm' | 'lg';
  isPlaying: boolean;
  rpm: 33 | 45;
  meta: SpotifyTrackMeta | null;
  onTogglePlay: () => void;
}) {
  const dim = size === 'lg' ? 'h-[210px] w-[210px] sm:h-[236px] sm:w-[236px]' : 'h-[86px] w-[86px]';
  const labelDim = size === 'lg' ? 'h-20 w-20 sm:h-24 sm:w-24' : 'h-9 w-9';
  const holeDim = size === 'lg' ? 'h-3 w-3' : 'h-2 w-2';
  const spinDuration = rpm === 45 ? '1.85s' : '3.2s';

  return (
    <button
      type="button"
      onClick={onTogglePlay}
      aria-label={isPlaying ? 'Pause track' : 'Play track'}
      title={isPlaying ? 'Tap disc to pause' : 'Tap disc to play'}
      className={`group relative shrink-0 cursor-pointer rounded-full transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${dim}`}
    >
      {isPlaying && (
        <>
          <motion.span
            aria-hidden="true"
            initial={{ scale: 0.94, opacity: 0.45 }}
            animate={{ scale: size === 'lg' ? 1.18 : 1.24, opacity: 0 }}
            transition={{ duration: rpm === 45 ? 1.15 : 1.7, repeat: Infinity, ease: 'easeOut' }}
            className="pointer-events-none absolute inset-0 rounded-full border border-accent/60"
          />
          <motion.span
            aria-hidden="true"
            initial={{ scale: 0.94, opacity: 0.35 }}
            animate={{ scale: size === 'lg' ? 1.26 : 1.32, opacity: 0 }}
            transition={{
              duration: rpm === 45 ? 1.15 : 1.7,
              delay: rpm === 45 ? 0.55 : 0.85,
              repeat: Infinity,
              ease: 'easeOut',
            }}
            className="pointer-events-none absolute inset-0 rounded-full border border-star/55"
          />
        </>
      )}

      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full border border-line-strong/60 bg-bg/50 shadow-inner"
      />

      {/* Smooth CSS-driven vinyl rotation — freezes cleanly at current angle on pause */}
      <div
        className="animate-vinyl-spin relative h-full w-full rounded-full border border-white/15 shadow-2xl"
        style={{
          animationDuration: spinDuration,
          animationPlayState: isPlaying ? 'running' : 'paused',
          background:
            size === 'lg'
              ? 'repeating-radial-gradient(circle at center, #0c0e16 0px, #0c0e16 3.5px, #1e2336 4.8px, #0c0e16 6.2px)'
              : 'repeating-radial-gradient(circle at center, #0c0e16 0px, #0c0e16 2.6px, #20253a 3.6px, #0c0e16 4.8px)',
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full opacity-45"
          style={{
            background:
              'conic-gradient(from 25deg, transparent 0deg, rgba(255,255,255,0.34) 30deg, transparent 62deg, transparent 205deg, rgba(255,255,255,0.28) 236deg, transparent 268deg)',
          }}
        />

        <div
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full bg-gradient-to-br from-accent via-star to-accent p-[2.5px] shadow-md ${labelDim}`}
        >
          {meta?.thumbnailUrl ? (
            <div className="relative h-full w-full overflow-hidden rounded-full">
              <img
                src={meta.thumbnailUrl}
                alt={meta.title}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
              <span
                className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-bg ring-1 ring-white/60 ${holeDim}`}
              />
            </div>
          ) : (
            <div className="flex h-full w-full items-center justify-center rounded-full bg-bg">
              <span className={`rounded-full bg-surface ring-1 ring-ink/30 ${holeDim}`} />
            </div>
          )}
        </div>
      </div>
    </button>
  );
}

function SeekBar({
  positionMs,
  durationMs,
  isPlaying,
  large = false,
  onSeek,
}: {
  positionMs: number;
  durationMs: number;
  isPlaying: boolean;
  large?: boolean;
  onSeek?: (ms: number) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const [draftMs, setDraftMs] = useState(positionMs);

  const shownMs = dragging ? draftMs : positionMs;
  const progressPct =
    durationMs > 0 ? Math.min(100, Math.max(0, (shownMs / durationMs) * 100)) : 0;

  return (
    <div className={`relative z-10 flex items-center gap-2.5 ${large ? 'mt-6 w-full' : 'mt-3'}`}>
      {durationMs > 0 && (
        <span className={`font-mono text-muted tabular-nums ${large ? 'text-[11px]' : 'text-[9px]'}`}>
          {formatMs(shownMs)}
        </span>
      )}

      <div
        className={`group/seek relative flex flex-1 items-center ${large ? 'h-6' : 'h-5'}`}
      >
        {/* Visual track */}
        <div
          className={`pointer-events-none relative w-full rounded-full bg-line/80 ${
            large ? 'h-[5px]' : 'h-[3.5px]'
          }`}
        >
          <div
            style={{ width: durationMs > 0 ? `${progressPct}%` : isPlaying ? '100%' : '0%' }}
            className={`h-full rounded-full bg-gradient-to-r from-accent via-star to-accent ${
              dragging ? '' : 'transition-[width] duration-150'
            } ${durationMs === 0 && isPlaying ? 'animate-pulse opacity-60' : ''}`}
          />
          {durationMs > 0 && (
            <span
              style={{ left: `${progressPct}%` }}
              className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent ring-2 ring-surface transition-transform duration-150 ${
                large || dragging
                  ? 'h-3.5 w-3.5 scale-100 shadow-md group-hover/seek:scale-125'
                  : 'h-2.5 w-2.5 scale-0 group-hover/seek:scale-100'
              }`}
            />
          )}
        </div>

        {/* Native accessible click + drag range overlay */}
        {durationMs > 0 && onSeek && (
          <input
            type="range"
            min={0}
            max={durationMs}
            step={1000}
            value={Math.min(durationMs, Math.max(0, shownMs))}
            aria-label="Seek track position"
            onPointerDown={() => {
              setDragging(true);
              setDraftMs(positionMs);
            }}
            onChange={(e) => {
              const nextMs = Number(e.target.value);
              setDraftMs(nextMs);
              onSeek(nextMs);
            }}
            onPointerUp={(e) => {
              const nextMs = Number((e.target as HTMLInputElement).value);
              setDragging(false);
              onSeek(nextMs);
            }}
            onPointerCancel={() => setDragging(false)}
            onBlur={() => setDragging(false)}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        )}
      </div>

      {durationMs > 0 && (
        <span className={`font-mono text-muted tabular-nums ${large ? 'text-[11px]' : 'text-[9px]'}`}>
          {formatMs(durationMs)}
        </span>
      )}
    </div>
  );
}

/**
 * Interactive floating miniature turntable console (with optional maximized
 * spotlight mode) synced directly to Spotify's Embed IFrame API & oEmbed meta.
 */
export function NowPlayingDiscCard({
  track,
  isPlaying,
  positionMs = 0,
  durationMs = 0,
  onTogglePlay,
  onSeek,
  onPrev,
  onNext,
  onClose,
}: {
  track: SpotifyTrack | null;
  isPlaying: boolean;
  positionMs?: number;
  durationMs?: number;
  onTogglePlay: () => void;
  onSeek?: (ms: number) => void;
  onPrev?: () => void;
  onNext?: () => void;
  onClose: () => void;
}) {
  const [rpm, setRpm] = useState<33 | 45>(33);
  const [maximized, setMaximized] = useState(false);
  const [meta, setMeta] = useState<SpotifyTrackMeta | null>(null);

  useEffect(() => {
    if (!track) {
      setMeta(null);
      setMaximized(false);
      return;
    }
    let cancelled = false;
    fetchSpotifyTrackMeta(track.id).then((m) => {
      if (!cancelled) setMeta(m);
    });
    return () => {
      cancelled = true;
    };
  }, [track?.id]);

  // Escape minimizes spotlight mode back to corner dock
  useEffect(() => {
    if (!maximized) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMaximized(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [maximized]);

  return (
    <AnimatePresence>
      {track && !maximized && (
        <motion.aside
          key="turntable-dock"
          initial={{ opacity: 0, y: 34, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 28, scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 320, damping: 25 }}
          aria-label="Interactive turntable card"
          style={{
            boxShadow: '0 24px 60px -18px rgba(0, 0, 0, 0.35), 0 0 0 1px var(--accent-border)',
          }}
          className="fixed inset-x-3 bottom-3 z-40 overflow-visible rounded-[24px] border border-accent-border/75 bg-surface/94 backdrop-blur-xl sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[356px] sm:rounded-[26px]"
        >
          {/* Floating notes while playing */}
          {isPlaying && (
            <>
              <motion.span
                aria-hidden="true"
                initial={{ opacity: 0, y: 0, x: 0 }}
                animate={{ opacity: [0, 0.95, 0], y: [-6, -42, -62], x: [0, -10, -16], rotate: [-10, 12] }}
                transition={{ duration: rpm === 45 ? 1.9 : 2.8, repeat: Infinity, ease: 'easeOut' }}
                className="pointer-events-none absolute -top-2 left-10 z-30 font-serif text-lg font-bold text-accent select-none"
              >
                ♪
              </motion.span>
              <motion.span
                aria-hidden="true"
                initial={{ opacity: 0, y: 0, x: 0 }}
                animate={{ opacity: [0, 0.9, 0], y: [-4, -36, -56], x: [0, 12, 18], rotate: [8, -12] }}
                transition={{ duration: rpm === 45 ? 2.2 : 3.2, delay: 1.0, repeat: Infinity, ease: 'easeOut' }}
                className="pointer-events-none absolute -top-1 left-20 z-30 font-serif text-base font-bold text-star select-none"
              >
                ♫
              </motion.span>
            </>
          )}

          <div className="relative overflow-hidden rounded-[26px] p-3.5">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 opacity-40 blur-3xl"
              style={{
                background:
                  'radial-gradient(circle at 22% 52%, var(--accent-soft), var(--star-soft) 45%, transparent 72%)',
              }}
            />

            <div className="relative z-10 flex items-center gap-4">
              <VinylPlatter
                size="sm"
                isPlaying={isPlaying}
                rpm={rpm}
                meta={meta}
                onTogglePlay={onTogglePlay}
              />

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-accent">
                      <motion.span
                        animate={isPlaying ? { opacity: [1, 0.25, 1], scale: [1, 0.85, 1] } : { opacity: 0.4 }}
                        transition={{ duration: 1.2, repeat: Infinity }}
                        className="h-1.5 w-1.5 rounded-full bg-accent"
                      />
                      <span>{isPlaying ? 'Now Playing' : 'Paused'}</span>
                    </span>
                    <p
                      className="mt-0.5 truncate font-display text-sm font-bold text-ink"
                      title={meta?.title || 'Loading track...'}
                    >
                      {meta?.title || 'Loading track…'}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setMaximized(true)}
                      aria-label="Maximize turntable card"
                      title="Maximize"
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-line bg-surface-soft/80 text-muted transition hover:border-accent hover:text-accent"
                    >
                      <Maximize2 className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      aria-label="Close turntable card"
                      title="Close"
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-line bg-surface-soft/80 text-muted transition hover:border-accent hover:text-ink"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                {/* Live Animated Waveform Bars */}
                <div className="mt-1.5 flex h-5 items-end gap-[3px]">
                  {[0.45, 0.85, 0.55, 1.0, 0.72, 0.92, 0.58, 0.88, 0.48, 0.76, 0.4].map((h, i) => (
                    <motion.span
                      key={i}
                      animate={
                        isPlaying
                          ? { height: ['3px', `${Math.round(h * 19)}px`, '4px'] }
                          : { height: '3px' }
                      }
                      transition={
                        isPlaying
                          ? {
                              duration: (rpm === 45 ? 0.42 : 0.62) + (i % 4) * 0.12,
                              repeat: Infinity,
                              repeatType: 'mirror',
                              ease: 'easeInOut',
                            }
                          : { duration: 0.25 }
                      }
                      className={`w-[3px] rounded-full ${i % 2 === 0 ? 'bg-accent' : 'bg-star'}`}
                    />
                  ))}
                </div>

                {/* Transport Row */}
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {onPrev && (
                      <button
                        type="button"
                        onClick={onPrev}
                        aria-label="Previous track"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-line bg-surface-soft text-muted transition hover:border-accent hover:text-ink"
                      >
                        <SkipBack className="h-3 w-3" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={onTogglePlay}
                      aria-label={isPlaying ? 'Pause track' : 'Play track'}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-accent text-accent-ink shadow-md transition hover:scale-105 active:scale-95"
                    >
                      {isPlaying ? (
                        <Pause className="h-3.5 w-3.5" />
                      ) : (
                        <Play className="ml-0.5 h-3.5 w-3.5" />
                      )}
                    </button>

                    {onNext && (
                      <button
                        type="button"
                        onClick={onNext}
                        aria-label="Next track"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-line bg-surface-soft text-muted transition hover:border-accent hover:text-ink"
                      >
                        <SkipForward className="h-3 w-3" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <a
                      href={`https://open.spotify.com/track/${track.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Open full song on Spotify"
                      title="Open full song on Spotify"
                      className="inline-flex items-center gap-1 rounded-full border border-accent-border/80 bg-accent-soft px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-accent transition hover:bg-accent hover:text-accent-ink"
                    >
                      <span>Spotify</span>
                      <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => setRpm((r) => (r === 33 ? 45 : 33))}
                      title="Toggle turntable speed"
                      className="rounded-full border border-line bg-surface-soft px-2 py-1 font-mono text-[9px] font-semibold tracking-[0.05em] text-muted transition hover:border-accent hover:text-accent"
                    >
                      {rpm}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <SeekBar
              positionMs={positionMs}
              durationMs={durationMs}
              isPlaying={isPlaying}
              onSeek={onSeek}
            />
          </div>
        </motion.aside>
      )}

      {/* Maximized Centered Turntable Spotlight View */}
      {track && maximized && (
        <motion.div
          key="turntable-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setMaximized(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-bg/75 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 18 }}
            transition={{ type: 'spring', stiffness: 300, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            style={{
              boxShadow: '0 32px 80px -20px rgba(0, 0, 0, 0.5), 0 0 0 1px var(--accent-border)',
            }}
            className="relative w-full max-w-md overflow-hidden rounded-[32px] border border-accent-border/80 bg-surface/96 p-7 text-center backdrop-blur-xl sm:p-8"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-10 opacity-35 blur-3xl"
              style={{
                background:
                  'radial-gradient(circle at 50% 35%, var(--accent-soft), var(--star-soft) 45%, transparent 72%)',
              }}
            />

            {/* Top Action Row */}
            <div className="relative z-10 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-accent">
                <motion.span
                  animate={isPlaying ? { opacity: [1, 0.25, 1] } : { opacity: 0.4 }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                  className="h-2 w-2 rounded-full bg-accent"
                />
                <span>{isPlaying ? 'Now Playing' : 'Paused'}</span>
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setMaximized(false)}
                  aria-label="Minimize turntable card"
                  title="Minimize"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface-soft text-muted transition hover:border-accent hover:text-accent"
                >
                  <Minimize2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close turntable card"
                  title="Close"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface-soft text-muted transition hover:border-accent hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Large Spinning Vinyl Turntable */}
            <div className="relative z-10 mt-6 flex justify-center">
              <VinylPlatter
                size="lg"
                isPlaying={isPlaying}
                rpm={rpm}
                meta={meta}
                onTogglePlay={onTogglePlay}
              />
            </div>

            {/* Song Title */}
            <h3 className="relative z-10 mt-7 truncate font-display text-2xl font-bold tracking-tight text-ink sm:text-[26px]">
              {meta?.title || 'Loading track…'}
            </h3>

            {/* Expressive Live Waveform */}
            <div className="relative z-10 mt-4 flex h-8 items-end justify-center gap-1">
              {[0.38, 0.72, 0.5, 0.94, 0.68, 1.0, 0.78, 0.92, 0.56, 0.84, 0.48, 0.74, 0.42].map(
                (h, i) => (
                  <motion.span
                    key={i}
                    animate={
                      isPlaying
                        ? { height: ['5px', `${Math.round(h * 30)}px`, '6px'] }
                        : { height: '5px' }
                    }
                    transition={
                      isPlaying
                        ? {
                            duration: (rpm === 45 ? 0.42 : 0.62) + (i % 4) * 0.12,
                            repeat: Infinity,
                            repeatType: 'mirror',
                            ease: 'easeInOut',
                          }
                        : { duration: 0.25 }
                    }
                    className={`w-[4px] rounded-full ${i % 2 === 0 ? 'bg-accent' : 'bg-star'}`}
                  />
                )
              )}
            </div>

            <SeekBar
              positionMs={positionMs}
              durationMs={durationMs}
              isPlaying={isPlaying}
              large
              onSeek={onSeek}
            />

            {/* Full Transport Controls */}
            <div className="relative z-10 mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setRpm((r) => (r === 33 ? 45 : 33))}
                className="rounded-full border border-line bg-surface-soft px-3 py-1.5 font-mono text-[10px] font-semibold tracking-[0.06em] text-muted transition hover:border-accent hover:text-accent"
              >
                {rpm} RPM
              </button>

              {onPrev && (
                <button
                  type="button"
                  onClick={onPrev}
                  aria-label="Previous track"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface-soft text-ink transition hover:border-accent hover:text-accent"
                >
                  <SkipBack className="h-4 w-4" />
                </button>
              )}

              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'Pause track' : 'Play track'}
                className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-accent text-accent-ink shadow-xl transition hover:scale-105 active:scale-95"
              >
                {isPlaying ? (
                  <Pause className="h-6 w-6" />
                ) : (
                  <Play className="ml-0.5 h-6 w-6" />
                )}
              </button>

              {onNext && (
                <button
                  type="button"
                  onClick={onNext}
                  aria-label="Next track"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface-soft text-ink transition hover:border-accent hover:text-accent"
                >
                  <SkipForward className="h-4 w-4" />
                </button>
              )}
            </div>

            <a
              href={`https://open.spotify.com/track/${track.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 mt-5 inline-flex items-center gap-1.5 rounded-full border border-accent-border bg-accent-soft px-4 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-accent transition hover:bg-accent hover:text-accent-ink"
            >
              <span>Open full track on Spotify</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
