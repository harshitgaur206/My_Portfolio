import { useCallback, useEffect, useRef, useState } from 'react';
import type { SpotifyTrack } from '../content/music';
import type { SpotifyEmbedController } from '../lib/spotifyIframeApi';
import type { TrackPlaybackInfo } from '../components/life/SpotifyTrackCard';

/**
 * Coordinates multiple Spotify Embed IFrame API controllers on a page so:
 * - Strictly ONE track can play at a time across both mobile and desktop
 * - The floating NowPlayingDiscCard shows the real active track, state & progress
 * - Play/Pause, Seek, and Prev/Next buttons directly control the real Spotify audio
 */
export function useSpotifyTurntable(tracks: readonly SpotifyTrack[]) {
  const controllersRef = useRef<Map<string, SpotifyEmbedController>>(new Map());
  const activeIdRef = useRef<string | null>(null);
  const isPlayingRef = useRef<boolean>(false);
  const lastSeekAtRef = useRef<number>(0);

  const [activeTrack, setActiveTrack] = useState<SpotifyTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [positionMs, setPositionMs] = useState(0);
  const [durationMs, setDurationMs] = useState(0);

  const pauseAllExcept = useCallback((keepId: string | null) => {
    controllersRef.current.forEach((ctrl, id) => {
      if (id === keepId) return;
      try {
        ctrl.pause();
      } catch {
        // ignore if embed is still booting
      }
    });
  }, []);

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

  const handleActivate = useCallback(
    (track: SpotifyTrack) => {
      if (activeIdRef.current !== track.id) {
        pauseAllExcept(track.id);
        activeIdRef.current = track.id;
        isPlayingRef.current = false;
        setActiveTrack(track);
        setPositionMs(0);
        setDurationMs(0);
      }
    },
    [pauseAllExcept]
  );

  const handlePlaybackUpdate = useCallback(
    (track: SpotifyTrack, info: TrackPlaybackInfo) => {
      if (!info.isPaused) {
        // Pause EVERY other Spotify controller so audio never overlaps even during rapid switches
        pauseAllExcept(track.id);
        activeIdRef.current = track.id;
        isPlayingRef.current = true;
        setActiveTrack(track);
        setIsPlaying(true);
        // Ignore stale position ticks right after a user seek so the thumb doesn't snap back
        if (Date.now() - lastSeekAtRef.current > 850) {
          setPositionMs(info.position);
        }
        setDurationMs(info.duration);
      } else if (activeIdRef.current === track.id) {
        isPlayingRef.current = false;
        setIsPlaying(false);
        if (Date.now() - lastSeekAtRef.current > 850) {
          setPositionMs(info.position);
        }
        setDurationMs(info.duration);
      }
    },
    [pauseAllExcept]
  );

  const togglePlay = useCallback(() => {
    const id = activeIdRef.current;
    if (!id) return;
    const ctrl = controllersRef.current.get(id);
    if (!ctrl) return;
    try {
      if (isPlayingRef.current) {
        ctrl.pause();
        isPlayingRef.current = false;
        setIsPlaying(false);
      } else {
        pauseAllExcept(id);
        ctrl.togglePlay();
        isPlayingRef.current = true;
        setIsPlaying(true);
      }
    } catch {
      // fallback if togglePlay throws before embed finishes booting
    }
  }, [pauseAllExcept]);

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

      pauseAllExcept(nextTrack.id);

      activeIdRef.current = nextTrack.id;
      setActiveTrack(nextTrack);
      setPositionMs(0);
      setDurationMs(0);

      const nextCtrl = controllersRef.current.get(nextTrack.id);
      if (nextCtrl) {
        try {
          nextCtrl.play();
          isPlayingRef.current = true;
          setIsPlaying(true);
        } catch {
          isPlayingRef.current = false;
          setIsPlaying(false);
        }
      }
    },
    [pauseAllExcept, tracks]
  );

  const close = useCallback(() => {
    pauseAllExcept(null);
    activeIdRef.current = null;
    isPlayingRef.current = false;
    setActiveTrack(null);
    setIsPlaying(false);
    setPositionMs(0);
    setDurationMs(0);
  }, [pauseAllExcept]);

  // Ensure audio stops cleanly when leaving /life or /music
  useEffect(() => {
    return () => {
      pauseAllExcept(null);
    };
  }, [pauseAllExcept]);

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
