import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTheme } from '../context/ThemeContext';

interface PortraitDot {
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  lum: number;
  edge: number;
  fade: number;
  seed: number;
  isShadowCore: boolean;
}

interface ParticlePortraitProps {
  src: string;
  className?: string;
  interactive?: boolean;
}

/**
 * Ultra-fine equilateral hex-packed photographic stipple / particle portrait.
 * - Unsharp-masked luminance sampling keeps eyes, brows, teeth, nose & hair razor-crisp on mobile & desktop
 * - Non-overlapping circular halftone dots (maxRad <= 0.455 * step) with calibrated Light & Dark tone curves
 * - Flood-filled border mask + elliptical shoulder vignette eliminates edge notches
 * - Cached HiDPI static canvas runs at 0% CPU when idle; magnetic parting + click ripple kick in on demand
 */
export function ParticlePortrait({ src, className = '', interactive = true }: ParticlePortraitProps) {
  const { theme } = useTheme();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const dotsRef = useRef<PortraitDot[]>([]);
  const stepRef = useRef(2.08);
  const themeRef = useRef(theme);
  const staticDirtyRef = useRef(true);
  const onThemeChangeRef = useRef<(() => void) | null>(null);
  const [loaded, setLoaded] = useState(false);

  useLayoutEffect(() => {
    themeRef.current = theme;
    staticDirtyRef.current = true;
    onThemeChangeRef.current?.();
  }, [theme]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let rafActive = false;
    let visible = true;
    let needsFrame = true;
    let isDisposed = false;

    const staticCanvas = document.createElement('canvas');
    const staticCtx = staticCanvas.getContext('2d');

    const pointer = { x: -9999, y: -9999, active: false };
    const clickWave = { x: 0, y: 0, born: -9999 };

    const sampleImage = (img: HTMLImageElement) => {
      if (width <= 0 || height <= 0) return;

      const off = document.createElement('canvas');
      const offCtx = off.getContext('2d', { willReadFrequently: true });
      if (!offCtx) return;

      // Generous torso portrait extending ~1 inch lower down the hoodie chest & drawstrings
      const isNarrow = width < 400;
      const srcX = img.naturalWidth * (isNarrow ? 0.04 : 0.03);
      const srcY = img.naturalHeight * 0.145;
      const srcW = img.naturalWidth * (isNarrow ? 0.92 : 0.94);
      const srcH = img.naturalHeight * 0.72;

      const imgAspect = srcW / srcH;
      const boxAspect = width / height;
      let drawW = width;
      let drawH = height;
      let drawX = 0;
      let drawY = 0;

      if (imgAspect > boxAspect) {
        drawH = width / imgAspect;
        drawY = (height - drawH) * 0.5;
      } else {
        drawW = height * imgAspect;
        drawX = (width - drawW) * 0.5;
      }

      // 45-degree rotated diamond halftone pitch: horizontal neighbor distance = pitch * sqrt(2),
      // so dots can NEVER fuse into horizontal scanlines at 1x, 1.25x, 1.5x, or 2x display scaling.
      const pitch = isNarrow ? 1.95 : 2.5;
      stepRef.current = pitch;
      const diagFactor = Math.SQRT1_2;
      const cx = width * 0.5;
      const cy = height * 0.5;

      // Sample source image onto a clean ~0.5x buffer for fast flood-fill + structural edge detection
      const sScale = 0.5;
      const cols = Math.max(24, Math.floor(width * sScale));
      const rows = Math.max(24, Math.floor(height * sScale));
      off.width = cols;
      off.height = rows;

      offCtx.imageSmoothingEnabled = true;
      offCtx.imageSmoothingQuality = 'high';
      offCtx.fillStyle = '#000000';
      offCtx.fillRect(0, 0, cols, rows);
      offCtx.drawImage(
        img,
        srcX,
        srcY,
        srcW,
        srcH,
        (drawX / width) * cols,
        (drawY / height) * rows,
        (drawW / width) * cols,
        (drawH / height) * rows
      );

      const raw = offCtx.getImageData(0, 0, cols, rows).data;
      const rawLum = new Float32Array(cols * rows);
      for (let i = 0; i < cols * rows; i++) {
        const p = i * 4;
        rawLum[i] = (0.299 * raw[p] + 0.587 * raw[p + 1] + 0.114 * raw[p + 2]) / 255;
      }

      // Flood-fill ONLY pure studio black (< 0.024) from top & full side borders so shoulders
      // clear cleanly with zero backdrop bars and zero dark hoodie crease notches.
      const isBg = new Uint8Array(cols * rows);
      const queue: number[] = [];
      const pushIfBg = (x: number, y: number) => {
        if (x < 0 || x >= cols || y < 0 || y >= rows) return;
        const idx = y * cols + x;
        if (isBg[idx]) return;
        if (rawLum[idx] < 0.024) {
          isBg[idx] = 1;
          queue.push(idx);
        }
      };
      for (let x = 0; x < cols; x++) {
        pushIfBg(x, 0);
      }
      for (let y = 0; y < rows; y++) {
        pushIfBg(0, y);
        pushIfBg(cols - 1, y);
      }
      let head = 0;
      while (head < queue.length) {
        const idx = queue[head++];
        const x = idx % cols;
        const y = (idx - x) / cols;
        pushIfBg(x - 1, y);
        pushIfBg(x + 1, y);
        pushIfBg(x, y - 1);
        pushIfBg(x, y + 1);
      }

      const sharpAmount = isNarrow ? 0.68 : 0.58;
      const halfGrid = Math.ceil(Math.hypot(width, height) / (2 * pitch)) + 1;
      const dots: PortraitDot[] = [];

      for (let i = -halfGrid; i <= halfGrid; i++) {
        for (let j = -halfGrid; j <= halfGrid; j++) {
          const ox = cx + (i - j) * pitch * diagFactor;
          const oy = cy + (i + j) * pitch * diagFactor;
          if (ox < 1 || ox >= width - 1 || oy < 1 || oy >= height - 1) continue;

          const c = Math.floor((ox / width) * cols);
          const r = Math.floor((oy / height) * rows);
          if (c < 1 || c >= cols - 1 || r < 1 || r >= rows - 1) continue;

          const idx = r * cols + c;
          if (isBg[idx]) continue;

          const center = rawLum[idx];
          const nearBg =
            isBg[idx - 1] === 1 ||
            isBg[idx + 1] === 1 ||
            isBg[idx - cols] === 1 ||
            isBg[idx + cols] === 1;
          if (nearBg && center < 0.08) continue;

          const ny = oy / height;
          const nx = ox / width;
          const bottomFade =
            ny > 0.80 ? Math.max(0, Math.pow(1 - Math.min(1, (ny - 0.80) / 0.18), 1.45)) : 1;
          const sideFade = nx < 0.02 ? nx / 0.02 : nx > 0.98 ? (1 - nx) / 0.02 : 1;
          const rimTrim = nearBg && center < 0.14 ? 0.72 : 1;
          const fade = bottomFade * sideFade * rimTrim;
          if (fade < 0.08) continue;

          // Edge-aware sampling: gently smooth cheeks while keeping eyes, brows, teeth & hair razor crisp
          const blur =
            (center * 4 +
              (rawLum[idx - 1] + rawLum[idx + 1] + rawLum[idx - cols] + rawLum[idx + cols]) * 2 +
              rawLum[idx - cols - 1] +
              rawLum[idx - cols + 1] +
              rawLum[idx + cols - 1] +
              rawLum[idx + cols + 1]) /
            16;
          const gx = rawLum[idx + 1] - rawLum[idx - 1];
          const gy = rawLum[idx + cols] - rawLum[idx - cols];
          const grad = Math.sqrt(gx * gx + gy * gy);
          const edge = Math.min(1, grad * 2.8);
          const detailMix = grad > 0.065 ? sharpAmount : -0.28;
          const refined = Math.max(0, Math.min(1, center + (center - blur) * detailMix));
          const norm = Math.max(0, Math.min(1, (refined - 0.025) / 0.90));

          dots.push({
            ox,
            oy,
            x: ox,
            y: oy,
            vx: 0,
            vy: 0,
            lum: norm,
            edge,
            fade,
            seed: Math.random(),
            isShadowCore: !nearBg && center < 0.10,
          });
        }
      }

      dotsRef.current = dots;
      needsFrame = true;
      staticDirtyRef.current = true;
    };

    const drawBuckets = (targetCtx: CanvasRenderingContext2D, useOrigin: boolean, nowMs = 0) => {
      const dots = dotsRef.current;
      if (!dots.length) return;

      const isLight = themeRef.current === 'light';
      const isNarrow = width < 400;
      const step = stepRef.current;
      // 45° halftone dot radii: zero row merging horizontally while giving rich velvety ink density
      const maxRadLight = step * 0.495;
      const maxRadDark = step * 0.495;
      const minRad = isNarrow ? 0.14 : 0.16;
      targetCtx.clearRect(0, 0, width, height);

      // 6 tonal buckets (eliminates skin posterization/banding) + 1 hover accent bucket
      const b0 = new Path2D();
      const b1 = new Path2D();
      const b2 = new Path2D();
      const b3 = new Path2D();
      const b4 = new Path2D();
      const b5 = new Path2D();
      const bHover = new Path2D();

      // Bounded, jitter-free magnetic parting computed from fixed home coords (p.ox, p.oy)
      const mouseRadius = 56;
      const mouseSq = mouseRadius * mouseRadius;
      const maxPush = 13;
      const waveAge = nowMs - clickWave.born;
      const waveActive = waveAge >= 0 && waveAge < 700;
      const waveR = (waveAge / 700) * 240;

      let movingCount = 0;

      for (let i = 0; i < dots.length; i++) {
        const p = dots[i];
        let px = p.ox;
        let py = p.oy;
        let hoverBoost = 0;

        if (!useOrigin) {
          let tx = p.ox;
          let ty = p.oy;

          if (pointer.active) {
            const dx = p.ox - pointer.x;
            const dy = p.oy - pointer.y;
            const dSq = dx * dx + dy * dy;

            if (dSq < mouseSq) {
              const dist = Math.sqrt(dSq) || 0.001;
              const k = 1 - dist / mouseRadius;
              const ease = k * k * (3 - 2 * k);
              tx += (dx / dist) * maxPush * ease;
              ty += (dy / dist) * maxPush * ease;
              hoverBoost = ease;
            }
          }

          if (waveActive) {
            const wx = p.ox - clickWave.x;
            const wy = p.oy - clickWave.y;
            const wDist = Math.sqrt(wx * wx + wy * wy) || 0.001;
            const band = Math.max(0, 1 - Math.abs(wDist - waveR) / 28);
            if (band > 0) {
              const strength = band * (1 - waveAge / 700);
              tx += (wx / wDist) * 9 * strength;
              ty += (wy / wDist) * 9 * strength;
              hoverBoost = Math.max(hoverBoost, strength * 0.9);
            }
          }

          p.x += (tx - p.x) * 0.2;
          p.y += (ty - p.y) * 0.2;
          px = p.x;
          py = p.y;

          if (Math.abs(p.x - p.ox) + Math.abs(p.y - p.oy) > 0.08) {
            movingCount++;
          } else {
            p.x = p.ox;
            p.y = p.oy;
          }
        }

        let rad = 0;
        let target: Path2D;

        if (isLight) {
          // Deep, bold archival espresso portrait on 45° diamond halftone (zero horizontal lines)
          const luma = p.lum * 0.88;
          const sCurve = luma * luma * (3 - 2 * luma);
          const blended = luma * 0.50 + sCurve * 0.50;
          const rawDark = Math.pow(Math.max(0, 1 - blended), isNarrow ? 0.68 : 0.66);
          const darkness = Math.min(1, rawDark + p.edge * 0.11 * Math.max(0.32, 1 - blended));
          rad = darkness * maxRadLight * p.fade;
          if (rad < minRad) continue;

          if (hoverBoost > 0.22) {
            rad = Math.min(maxRadLight * 1.12, rad + hoverBoost * 0.36);
            target = bHover;
          } else if (darkness > 0.68 || p.isShadowCore) {
            target = b0;
          } else if (darkness > 0.54) {
            target = b1;
          } else if (darkness > 0.40) {
            target = b2;
          } else if (darkness > 0.27) {
            target = b3;
          } else if (darkness > 0.15) {
            target = b4;
          } else {
            target = b5;
          }
        } else {
          // Dark-mode luminous portrait: strong midtone lift + crisp sculpted highlights so hair, hoodie & face never look faded
          const lifted = Math.pow(Math.max(0, p.lum), 0.62);
          let tone = Math.min(
            1,
            Math.max(0, lifted * 1.04 + p.edge * 0.10 * Math.max(0.32, lifted))
          );
          // Subtle rim & interior texture keeps dark hair & hoodie folds richly visible against #07191A teal
          if (p.lum < 0.18) {
            tone = Math.max(tone, p.edge > 0.16 ? 0.30 : 0.19);
          }
          rad = tone * maxRadDark * p.fade;
          if (rad < minRad) continue;

          if (hoverBoost > 0.22) {
            rad = Math.min(maxRadDark * 1.12, rad + hoverBoost * 0.36);
            target = bHover;
          } else if (tone > 0.72) {
            target = b0;
          } else if (tone > 0.55) {
            target = b1;
          } else if (tone > 0.40) {
            target = b2;
          } else if (tone > 0.26) {
            target = b3;
          } else if (tone > 0.15) {
            target = b4;
          } else {
            target = b5;
          }
        }

        // Static cache draws pure circles (zero square ink inflation); active animation uses area-matched rect for tiny dots
        if (useOrigin || rad >= 0.6) {
          target.moveTo(px + rad, py);
          target.arc(px, py, rad, 0, Math.PI * 2);
        } else {
          const halfSide = rad * 0.8862;
          target.rect(px - halfSide, py - halfSide, halfSide * 2, halfSide * 2);
        }
      }

      if (isLight) {
        targetCtx.fillStyle = 'rgba(18, 10, 6, 1)';          // Deepest espresso ink #120A06
        targetCtx.fill(b0);
        targetCtx.fillStyle = 'rgba(30, 17, 10, 0.98)';      // Rich dark roast #1E110A
        targetCtx.fill(b1);
        targetCtx.fillStyle = 'rgba(46, 28, 18, 0.95)';      // Dark walnut #2E1C12
        targetCtx.fill(b2);
        targetCtx.fillStyle = 'rgba(66, 42, 28, 0.90)';      // Roasted umber #422A1C
        targetCtx.fill(b3);
        targetCtx.fillStyle = 'rgba(88, 60, 42, 0.82)';      // Deep sepia #583C2A
        targetCtx.fill(b4);
        targetCtx.fillStyle = 'rgba(112, 80, 58, 0.68)';     // Warm brown mid #70503A
        targetCtx.fill(b5);
        targetCtx.fillStyle = 'rgba(178, 69, 9, 0.96)';      // Burnt orange hover flare #B24509
        targetCtx.fill(bHover);
      } else {
        targetCtx.fillStyle = 'rgba(242, 249, 247, 1)';      // Pure crisp mist highlights #F2F9F7
        targetCtx.fill(b0);
        targetCtx.fillStyle = 'rgba(224, 239, 235, 0.96)';   // Luminous cheekbones & skin #E0EFEB
        targetCtx.fill(b1);
        targetCtx.fillStyle = 'rgba(198, 226, 220, 0.88)';   // Clear aqua-cream midtones #C6E2DC
        targetCtx.fill(b2);
        targetCtx.fillStyle = 'rgba(166, 206, 200, 0.74)';   // Rich hoodie & shadow detail #A6CEC8
        targetCtx.fill(b3);
        targetCtx.fillStyle = 'rgba(130, 180, 176, 0.56)';   // Crisp dark fabric & hair texture #82B4B0
        targetCtx.fill(b4);
        targetCtx.fillStyle = 'rgba(96, 150, 148, 0.40)';    // Defined silhouette rim #609694
        targetCtx.fill(b5);
        targetCtx.fillStyle = 'rgba(232, 134, 74, 0.98)';    // Terracotta hover flare #E8864A
        targetCtx.fill(bHover);
      }

      const waveStillActive = nowMs - clickWave.born < 700;
      if (!useOrigin && movingCount === 0 && !pointer.active && !waveStillActive) {
        needsFrame = false;
      }
    };

    const paintStatic = () => {
      if (width <= 0 || height <= 0) return;
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(staticCanvas, 0, 0, width, height);
    };

    const rebuildStaticCache = () => {
      if (!staticCtx || width <= 0 || height <= 0) return;
      staticCanvas.width = Math.floor(width * dpr);
      staticCanvas.height = Math.floor(height * dpr);
      staticCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawBuckets(staticCtx, true);
      staticDirtyRef.current = false;
    };

    const tick = (now: number) => {
      rafActive = false;
      if (isDisposed || !visible || document.hidden) return;
      if (!dotsRef.current.length) return;

      if (staticDirtyRef.current) {
        rebuildStaticCache();
      }

      if (reduced) {
        paintStatic();
        return;
      }

      const waveStillActive = now - clickWave.born < 700;
      if (needsFrame || pointer.active || waveStillActive) {
        drawBuckets(ctx, false, now);
      } else {
        paintStatic();
      }

      if (needsFrame || pointer.active || waveStillActive) {
        rafActive = true;
        rafId = requestAnimationFrame(tick);
      } else {
        paintStatic();
      }
    };

    const scheduleTick = () => {
      if (isDisposed || rafActive || !visible || document.hidden || !dotsRef.current.length) return;
      rafActive = true;
      rafId = requestAnimationFrame(tick);
    };

    const resize = () => {
      const rect = wrapper.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      if (Math.abs(rect.width - width) < 0.5 && Math.abs(rect.height - height) < 0.5) return;
      width = rect.width;
      height = rect.height;
      // Supersample at >= 2x so circles stay razor-smooth with zero horizontal moiré on 1x desktop screens
      dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 2.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
        sampleImage(imgRef.current);
        rebuildStaticCache();
        paintStatic();
      }
    };

    onThemeChangeRef.current = () => {
      if (!dotsRef.current.length || width <= 0 || height <= 0) return;
      rebuildStaticCache();
      paintStatic();
      if (!reduced) {
        needsFrame = true;
        scheduleTick();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!interactive || e.pointerType === 'touch') return;
      const rect = wrapper.getBoundingClientRect();
      const pad = 24;
      const inside =
        e.clientX >= rect.left - pad &&
        e.clientX <= rect.right + pad &&
        e.clientY >= rect.top - pad &&
        e.clientY <= rect.bottom + pad;
      if (inside) {
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
        pointer.active = true;
        needsFrame = true;
        scheduleTick();
      } else if (pointer.active) {
        pointer.active = false;
        needsFrame = true;
        scheduleTick();
      }
    };

    const onPointerLeave = () => {
      if (!pointer.active) return;
      pointer.active = false;
      needsFrame = true;
      scheduleTick();
    };

    const onClick = (e: MouseEvent) => {
      if (!interactive || reduced) return;
      const rect = wrapper.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      if (inside) {
        clickWave.x = e.clientX - rect.left;
        clickWave.y = e.clientY - rect.top;
        clickWave.born = performance.now();
        needsFrame = true;
        scheduleTick();
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
        rafActive = false;
      } else if (visible && (needsFrame || pointer.active)) {
        scheduleTick();
      }
    };

    const obs = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible && !document.hidden) {
          if (staticDirtyRef.current && dotsRef.current.length) {
            rebuildStaticCache();
            paintStatic();
          }
          if (needsFrame || pointer.active) scheduleTick();
        } else {
          cancelAnimationFrame(rafId);
          rafActive = false;
        }
      },
      { threshold: 0.01 }
    );

    const img = new Image();
    imgRef.current = img;
    img.onload = () => {
      if (isDisposed) return;
      setLoaded(true);
      resize();
      if (!dotsRef.current.length && width > 0 && height > 0) {
        sampleImage(img);
      }
      rebuildStaticCache();
      paintStatic();
    };
    img.onerror = () => {
      if (!isDisposed) setLoaded(false);
    };
    img.src = src;

    resize();
    obs.observe(wrapper);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => resize()) : null;
    ro?.observe(wrapper);
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('click', onClick, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      isDisposed = true;
      onThemeChangeRef.current = null;
      cancelAnimationFrame(rafId);
      rafActive = false;
      obs.disconnect();
      ro?.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('click', onClick);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [src, interactive]);

  return (
    <div
      ref={wrapperRef}
      aria-label="Interactive ultra-fine particle portrait of Harshit Gaur"
      role="img"
      className={`relative select-none ${className}`}
    >
      <canvas
        ref={canvasRef}
        style={{
          maskImage:
            'linear-gradient(to top, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 3%, rgba(0,0,0,0.22) 8%, rgba(0,0,0,0.62) 14%, rgba(0,0,0,0.92) 20%, rgba(0,0,0,1) 26%, rgba(0,0,0,1) 100%)',
          WebkitMaskImage:
            'linear-gradient(to top, rgba(0,0,0,0) 0%, rgba(0,0,0,0) 3%, rgba(0,0,0,0.22) 8%, rgba(0,0,0,0.62) 14%, rgba(0,0,0,0.92) 20%, rgba(0,0,0,1) 26%, rgba(0,0,0,1) 100%)',
        }}
        className={`block h-full w-full transition-opacity duration-200 ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  );
}
