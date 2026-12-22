export interface SpotifyPlaybackUpdate {
  data: {
    isPaused: boolean;
    isBuffering: boolean;
    duration: number;
    position: number;
  };
}

export interface SpotifyEmbedController {
  play: () => void;
  pause: () => void;
  resume: () => void;
  togglePlay: () => void;
  seek: (seconds: number) => void;
  loadUri: (uri: string, preferVideo?: boolean, startAt?: number) => void;
  destroy: () => void;
  addListener: (event: 'playback_update' | 'ready', callback: (e: SpotifyPlaybackUpdate) => void) => void;
}

export interface SpotifyIframeAPI {
  createController: (
    element: HTMLElement,
    options: { uri: string; width?: string | number; height?: string | number },
    callback: (controller: SpotifyEmbedController) => void
  ) => void;
}

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: SpotifyIframeAPI) => void;
    __spotifyIframeApiPromise?: Promise<SpotifyIframeAPI>;
  }
}

export function loadSpotifyIframeApi(): Promise<SpotifyIframeAPI> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window is not available'));
  }
  if (window.__spotifyIframeApiPromise) {
    return window.__spotifyIframeApiPromise;
  }

  window.__spotifyIframeApiPromise = new Promise<SpotifyIframeAPI>((resolve, reject) => {
    const prev = window.onSpotifyIframeApiReady;
    window.onSpotifyIframeApiReady = (api) => {
      prev?.(api);
      resolve(api);
    };

    if (!document.querySelector('script[src="https://open.spotify.com/embed/iframe-api/v1"]')) {
      const script = document.createElement('script');
      script.src = 'https://open.spotify.com/embed/iframe-api/v1';
      script.async = true;
      script.onerror = () => {
        window.__spotifyIframeApiPromise = undefined;
        reject(new Error('Failed to load Spotify IFrame API'));
      };
      document.head.appendChild(script);
    }
  });

  return window.__spotifyIframeApiPromise;
}

export interface SpotifyTrackMeta {
  title: string;
  thumbnailUrl: string;
}

const metaCache = new Map<string, SpotifyTrackMeta>();

export async function fetchSpotifyTrackMeta(trackId: string): Promise<SpotifyTrackMeta | null> {
  const cached = metaCache.get(trackId);
  if (cached) return cached;
  try {
    const res = await fetch(
      `https://open.spotify.com/oembed?url=${encodeURIComponent(`https://open.spotify.com/track/${trackId}`)}`
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { title?: string; thumbnail_url?: string };
    const meta: SpotifyTrackMeta = {
      title: data.title || 'Spotify Track',
      thumbnailUrl: data.thumbnail_url || '',
    };
    metaCache.set(trackId, meta);
    return meta;
  } catch {
    return null;
  }
}
