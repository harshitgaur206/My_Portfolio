import { useCallback, useRef, useState } from 'react';
import type { SpotifyTrack } from '../content/music';
import type { SpotifyEmbedController } from '../lib/spotifyIframeApi';
import type { TrackPlaybackInfo } from '../components/life/SpotifyTrackCard';

/**
 * Coordinates multiple Spotify Embed IFrame API controllers on a page so:
 * - Clicking Play on any track pauses the previously playing track
 * - The floating NowPlayingDiscCard shows the real active track, state & progress
 * - Play/Pause and Prev/Next buttons directly control the real Spotify audio
 */
export function useSpotifyTurntable(tracks: readonly SpotifyTrack[]) {
  const controllersRef = useRef<Map<string, SpotifyEmbedController>>(new Map());
  const activeIdRef = useRef<string | null>(null);
  const lastSeekAtRef = useRef<number>(0);

  const [activeTrack, setActiveTrack] = useState<SpotifyTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [positionMs, setPositionMs] = useState(0);
  const [durationMs, setDurationMs] = useState(0);

  const handleControllerReady = useCallback(
    (trackId: string, controller: SpotifyEmbedController | null) => {
      if (controller) {
        controllersRef.current.set(trackId, controller);
      } else {
        controllersRef.current.delete(trackId);
      }
    },
    []
  );

  const handleActivate = useCallback((track: SpotifyTrack) => {
    if (activeIdRef.current !== track.id) {
      activeIdRef.current = track.id;
      setActiveTrack(track);
      setPositionMs(0);
      setDurationMs(0);
    }
  }, []);

  const handlePlaybackUpdate = useCallback(
    (track: SpotifyTrack, info: TrackPlaybackInfo) => {
      if (!info.isPaused) {
        // Pause any other playing Spotify controller so audio never overlaps
        if (activeIdRef.current && activeIdRef.current !== track.id) {
          const prevCtrl = controllersRef.current.get(activeIdRef.current);
          try {
            prevCtrl?.pause();
          } catch {
            // ignore
          }
        }
        activeIdRef.current = track.id;
        setActiveTrack(track);
        setIsPlaying(true);
        // Ignore stale position ticks right after a user seek so the thumb doesn't snap back
        if (Date.now() - lastSeekAtRef.current > 850) {
          setPositionMs(info.position);
        }
        setDurationMs(info.duration);
      } else if (activeIdRef.current === track.id) {
        setIsPlaying(false);
        if (Date.now() - lastSeekAtRef.current > 850) {
          setPositionMs(info.position);
        }
        setDurationMs(info.duration);
      }
    },
    []
  );

  const togglePlay = useCallback(() => {
    const id = activeIdRef.current;
    if (!id) return;
    const ctrl = controllersRef.current.get(id);
    if (!ctrl) return;
    try {
      ctrl.togglePlay();
    } catch {
      // fallback if togglePlay throws before embed finishes booting
    }
  }, []);

  const seekTo = useCallback((ms: number) => {
    const id = activeIdRef.current;
    if (!id) return;
    const ctrl = controllersRef.current.get(id);
    const clampedMs = Math.max(0, ms);
    lastSeekAtRef.current = Date.now();
    setPositionMs(clampedMs);
    if (!ctrl) return;
    try {
      // Spotify Embed IFrame API expects integer seconds for seek(seconds)
      ctrl.seek(Math.floor(clampedMs / 1000));
    } catch {
      // ignore if embed does not support seek yet
    }
  }, []);

  const stepTrack = useCallback(
    (dir: -1 | 1) => {
      if (tracks.length === 0) return;
      const curIdx = activeIdRef.current
        ? tracks.findIndex((t) => t.id === activeIdRef.current)
        : 0;
      const nextIdx = (curIdx + dir + tracks.length) % tracks.length;
      const nextTrack = tracks[nextIdx];

      // Pause old track
      if (activeIdRef.current && activeIdRef.current !== nextTrack.id) {
        try {
          controllersRef.current.get(activeIdRef.current)?.pause();
        } catch {
          // ignore
        }
      }

      activeIdRef.current = nextTrack.id;
      setActiveTrack(nextTrack);
      setPositionMs(0);
      setDurationMs(0);

      const nextCtrl = controllersRef.current.get(nextTrack.id);
      if (nextCtrl) {
        try {
          nextCtrl.play();
          setIsPlaying(true);
        } catch {
          setIsPlaying(false);
        }
      }
    },
    [tracks]
  );

  const close = useCallback(() => {
    if (activeIdRef.current) {
      try {
        controllersRef.current.get(activeIdRef.current)?.pause();
      } catch {
        // ignore
      }
    }
    activeIdRef.current = null;
    setActiveTrack(null);
    setIsPlaying(false);
    setPositionMs(0);
    setDurationMs(0);
  }, []);

  return {
    activeTrack,
    isPlaying,
    positionMs,
    durationMs,
    handleControllerReady,
    handleActivate,
    handlePlaybackUpdate,
    togglePlay,
    seekTo,
    prevTrack: useCallback(() => stepTrack(-1), [stepTrack]),
    nextTrack: useCallback(() => stepTrack(1), [stepTrack]),
    close,
  };
}
