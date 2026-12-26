import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  loadSpotifyIframeApi,
  type SpotifyEmbedController,
} from '../../lib/spotifyIframeApi';
import type { SpotifyTrack } from '../../content/music';

export interface TrackPlaybackInfo {
  isPaused: boolean;
  position: number;
  duration: number;
}

function normalizeSpotifyIframe(root: HTMLElement, embedHeight: number): boolean {
  const iframes = root.querySelectorAll('iframe');
  if (iframes.length === 0) return false;
  iframes.forEach((iframe) => {
    if (iframe.dataset.normalized === String(embedHeight)) return;
    iframe.dataset.normalized = String(embedHeight);
    iframe.setAttribute('scrolling', 'no');
    iframe.setAttribute('width', '100%');
    iframe.setAttribute('height', String(embedHeight));
    iframe.style.display = 'block';
    iframe.style.width = '100%';
    iframe.style.minWidth = '100%';
    iframe.style.maxWidth = '100%';
    iframe.style.height = `${embedHeight}px`;
    iframe.style.border = '0';
    iframe.style.borderRadius = '12px';
    iframe.style.overflow = 'hidden';
    iframe.style.background = 'transparent';
    iframe.style.colorScheme = 'dark';
  });
  return true;
}

export function SpotifyTrackCard({
  trackId,
  si,
  index,
  variant = 'compact',
  tilt = 0,
  isActive = false,
  isPlaying = false,
  onActivate,
  onControllerReady,
  onPlaybackUpdate,
  className = '',
}: {
  trackId: string;
  si: string;
  index: number;
  isDarkTheme?: boolean;
  variant?: 'compact' | 'tall';
  tilt?: number;
  isActive?: boolean;
  isPlaying?: boolean;
  onActivate?: (track: SpotifyTrack) => void;
  onControllerReady?: (trackId: string, controller: SpotifyEmbedController | null) => void;
  onPlaybackUpdate?: (track: SpotifyTrack, info: TrackPlaybackInfo) => void;
  className?: string;
}) {
  const [hovered, setHovered] = useState(false);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  const embedHostRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<SpotifyEmbedController | null>(null);
  const callbacksRef = useRef({ onControllerReady, onPlaybackUpdate, onActivate });
  callbacksRef.current = { onControllerReady, onPlaybackUpdate, onActivate };

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // On mobile phones, always use clean 80px compact player & zero rotation so Spotify iframes never clip or show white scrollbars!
  const effectiveTilt = isMobile ? 0 : tilt;
  const baseTransform = `rotate(${effectiveTilt}deg)`;
  const embedHeight = isMobile ? 80 : variant === 'tall' ? 352 : 80;

  useEffect(() => {
    const host = embedHostRef.current;
    if (!host) return;
    let cancelled = false;

    const mountPoint = document.createElement('div');
    mountPoint.style.width = '100%';
    mountPoint.style.minWidth = '0';
    mountPoint.style.height = `${embedHeight}px`;
    mountPoint.style.overflow = 'hidden';
    host.innerHTML = '';
    host.appendChild(mountPoint);

    // Watch only childList for injected iframe, then disconnect immediately (prevents attribute mutation loops!)
    const mo = new MutationObserver(() => {
      if (normalizeSpotifyIframe(host, embedHeight)) {
        mo.disconnect();
      }
    });
    mo.observe(host, { childList: true, subtree: true });

    const renderFallbackIframe = () => {
      if (cancelled || !host) return;
      host.innerHTML = `<iframe src="https://open.spotify.com/embed/track/${trackId}?utm_source=generator&si=${si}" width="100%" height="${embedHeight}" frameBorder="0" scrolling="no" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" style="display:block;width:100%;min-width:100%;max-width:100%;height:${embedHeight}px;border:0;border-radius:12px;overflow:hidden;"></iframe>`;
      normalizeSpotifyIframe(host, embedHeight);
    };

    // Use Spotify Embed IFrame API on BOTH mobile and desktop so only one song plays at a time
    // and the Now Playing disc card can pause, resume, seek, and skip tracks reliably on phones too.
    // normalizeSpotifyIframe forces compact 80px height & scrolling="no" to prevent narrow-screen clipping.
    loadSpotifyIframeApi()
      .then((api) => {
        if (cancelled) return;
        api.createController(
          mountPoint,
          {
            uri: `spotify:track:${trackId}`,
            width: '100%',
            height: embedHeight,
          },
          (controller) => {
            if (cancelled) {
              try {
                controller.destroy();
              } catch {
                // ignore
              }
              return;
            }
            normalizeSpotifyIframe(host, embedHeight);
            controllerRef.current = controller;
            callbacksRef.current.onControllerReady?.(trackId, controller);
            controller.addListener('playback_update', (e) => {
              if (cancelled || !e?.data) return;
              callbacksRef.current.onPlaybackUpdate?.(
                { id: trackId, si },
                {
                  isPaused: Boolean(e.data.isPaused),
                  position: Number(e.data.position) || 0,
                  duration: Number(e.data.duration) || 0,
                }
              );
            });
          }
        );
      })
      .catch(renderFallbackIframe);

    return () => {
      cancelled = true;
      mo.disconnect();
      const ctrl = controllerRef.current;
      controllerRef.current = null;
      callbacksRef.current.onControllerReady?.(trackId, null);
      if (ctrl) {
        try {
          ctrl.destroy();
        } catch {
          // ignore
        }
      }
    };
  }, [trackId, si, embedHeight, isMobile]);

  useEffect(() => {
    const handleBlur = () => {
      const host = embedHostRef.current;
      if (host && document.activeElement && host.contains(document.activeElement)) {
        callbacksRef.current.onActivate?.({ id: trackId, si });
      }
    };
    window.addEventListener('blur', handleBlur);
    return () => window.removeEventListener('blur', handleBlur);
  }, [trackId, si]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isMobile) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotY = (px - 0.5) * 9;
    const rotX = (0.5 - py) * 7;
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
    e.currentTarget.style.transform = `perspective(950px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotate(0deg) translateY(-6px) scale(1.015)`;
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    setHovered(false);
    e.currentTarget.style.transform = `${baseTransform} translateY(0px) scale(1)`;
  };

  const showSpark = hovered || (isActive && isPlaying);

  return (
    <motion.div
      initial={{ opacity: 0, y: 22, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, delay: (index % 6) * 0.05, ease: [0.22, 1, 0.36, 1] }}
      className={`w-full min-w-0 ${className}`}
    >
      <motion.div
        animate={isMobile ? undefined : { y: [0, index % 2 === 0 ? -4 : 4, 0] }}
        transition={{
          duration: 5.5 + (index % 4) * 0.8,
          delay: (index * 0.4) % 2.4,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="relative w-full min-w-0"
      >
        <motion.span
          aria-hidden="true"
          animate={
            showSpark
              ? { opacity: [0, 1, 0], y: [4, -22, -34], x: [0, -8, -12], scale: [0.7, 1.15, 0.85] }
              : { opacity: 0 }
          }
          transition={{ duration: 1.25, repeat: showSpark ? Infinity : 0, ease: 'easeOut' }}
          className="pointer-events-none absolute -top-2 left-5 z-30 font-serif text-lg font-bold text-accent select-none"
        >
          ♪
        </motion.span>
        <motion.span
          aria-hidden="true"
          animate={
            showSpark
              ? { opacity: [0, 1, 0], y: [6, -18, -30], x: [0, 10, 15], scale: [0.75, 1.1, 0.8] }
              : { opacity: 0 }
          }
          transition={{
            duration: 1.4,
            delay: 0.35,
            repeat: showSpark ? Infinity : 0,
            ease: 'easeOut',
          }}
          className="pointer-events-none absolute -top-1 right-6 z-30 font-serif text-base font-bold text-star select-none"
        >
          ♫
        </motion.span>

        <div
          onMouseEnter={() => setHovered(true)}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{
            boxShadow:
              hovered || isActive ? '0 18px 40px -16px rgba(0, 0, 0, 0.38)' : 'var(--shadow-card)',
            transform: baseTransform,
            transition:
              'transform 260ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 260ms ease, border-color 260ms ease',
          }}
          className={`group relative z-10 w-full min-w-0 overflow-hidden rounded-[14px] border bg-transparent p-[1.5px] ${
            isActive ? 'border-transparent' : 'border-line/80 hover:border-transparent'
          }`}
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 rounded-[14px] bg-gradient-to-br from-accent via-star to-accent transition-opacity duration-300 ${
              isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            }`}
          />

          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-4 z-20 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-45"
            style={{
              background:
                'radial-gradient(220px circle at var(--mx, 50%) var(--my, 50%), var(--accent), transparent 72%)',
            }}
          />

          <div
            ref={embedHostRef}
            style={{ height: embedHeight }}
            className="relative z-10 w-full min-w-0 overflow-hidden rounded-[12.5px] bg-surface"
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
