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
 * Ultra-fine hex-packed photographic stipple / particle portrait.
 * - Fine 2.25px staggered hex grid (~16k–22k crisp non-overlapping micro-dots)
 * - 4-level tonal bucketing + gentler midtone gamma captures cheekbones, smile, teeth, eyes & hair strands
 * - Flood-filled border mask keeps inner darks (pupils, hair, drawstrings, inner hood) intact
 * - Fast offscreen cache renders idle frames near 0% CPU while optional magnetic parting runs on hover/click
 */
export function ParticlePortrait({ src, className = '', interactive = true }: ParticlePortraitProps) {
  const { theme } = useTheme();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const dotsRef = useRef<PortraitDot[]>([]);
  const stepRef = useRef(2.25);
  const themeRef = useRef(theme);
  const staticDirtyRef = useRef(true);
  const [loaded, setLoaded] = useState(false);

  useLayoutEffect(() => {
    themeRef.current = theme;
    staticDirtyRef.current = true;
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
    let visible = true;
    let needsFrame = true;

    const staticCanvas = document.createElement('canvas');
    const staticCtx = staticCanvas.getContext('2d');

    const pointer = { x: -9999, y: -9999, active: false };
    const clickWave = { x: 0, y: 0, born: -9999 };

    const sampleImage = (img: HTMLImageElement) => {
      if (width <= 0 || height <= 0) return;

      const off = document.createElement('canvas');
      const offCtx = off.getContext('2d', { willReadFrequently: true });
      if (!offCtx) return;

      // Tight studio crop around head, smile & hoodie shoulders
      const srcX = img.naturalWidth * 0.03;
      const srcY = img.naturalHeight * 0.16;
      const srcW = img.naturalWidth * 0.94;
      const srcH = img.naturalHeight * 0.70;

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

      // Fine crisp hex pitch on both desktop and mobile (eliminates blurry mobile portrait!)
      const step = width < 320 ? 2.15 : 2.25;
      stepRef.current = step;
      const rowStep = step * 0.88;
      const cols = Math.floor(width / step);
      const rows = Math.floor(height / rowStep);
      off.width = cols;
      off.height = rows;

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
      const lumGrid = new Float32Array(cols * rows);
      for (let i = 0; i < cols * rows; i++) {
        const p = i * 4;
        lumGrid[i] = (0.299 * raw[p] + 0.587 * raw[p + 1] + 0.114 * raw[p + 2]) / 255;
      }

      // Flood-fill outer pure-black backdrop from borders so inner darks stay solid
      const isBg = new Uint8Array(cols * rows);
      const queue: number[] = [];
      const pushIfBg = (x: number, y: number) => {
        if (x < 0 || x >= cols || y < 0 || y >= rows) return;
        const idx = y * cols + x;
        if (isBg[idx]) return;
        if (lumGrid[idx] < 0.065) {
          isBg[idx] = 1;
          queue.push(idx);
        }
      };
      for (let x = 0; x < cols; x++) {
        pushIfBg(x, 0);
        pushIfBg(x, rows - 1);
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

      const dots: PortraitDot[] = [];

      for (let r = 1; r < rows - 1; r++) {
        // Stagger odd rows by half-step for organic hex stippling (eliminates rigid grid moiré)
        const hexOffset = r % 2 === 1 ? step * 0.5 : 0;

        for (let c = 1; c < cols - 1; c++) {
          const idx = r * cols + c;
          if (isBg[idx]) continue;

          const l = lumGrid[idx];
          const gx = lumGrid[idx + 1] - lumGrid[idx - 1];
          const gy = lumGrid[idx + cols] - lumGrid[idx - cols];
          const edge = Math.min(1, Math.sqrt(gx * gx + gy * gy) * 3.1);

          // Gentle tonal stretch preserving delicate cheek/forehead/teeth shading
          const norm = Math.max(0, Math.min(1, (l - 0.025) / 0.92));

          // Feathered elliptical fade across bottom shoulders & side edges
          const ny = r / rows;
          const nx = c / cols;
          const bottomFade = ny > 0.72 ? Math.max(0, 1 - Math.pow((ny - 0.72) / 0.25, 1.55)) : 1;
          const sideFade = Math.min(
            1,
            nx < 0.06 ? nx / 0.06 : nx > 0.94 ? (1 - nx) / 0.06 : 1
          );
          const fade = bottomFade * sideFade;
          if (fade < 0.08) continue;

          const ox = c * step + hexOffset;
          const oy = r * rowStep;
          const seed = Math.random();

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
            seed,
            isShadowCore: l < 0.11,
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
      const maxRad = stepRef.current * 0.44;
      targetCtx.clearRect(0, 0, width, height);

      // 4 tonal buckets + 1 hover accent bucket
      const b0 = new Path2D();
      const b1 = new Path2D();
      const b2 = new Path2D();
      const b3 = new Path2D();
      const bHover = new Path2D();

      // Bounded, jitter-free magnetic parting computed from fixed home coords (p.ox, p.oy)
      const mouseRadius = 56;
      const mouseSq = mouseRadius * mouseRadius;
      const maxPush = 13; // Tasteful parting — face always stays crisp & recognizable!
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
              // Smooth ease-out curve (zero edge buzzing, zero chaotic blow-apart)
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

          // Smooth critically-damped lerp directly to bounded target offset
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
          // Photographic ink stipple: gentle gamma keeps cheeks/forehead/lips contoured crisply
          const darkness = Math.min(1, Math.pow(1 - p.lum, 0.88) + p.edge * 0.28);
          rad = darkness * maxRad * p.fade;
          if (rad < 0.14) continue;

          if (hoverBoost > 0.22) {
            rad = Math.min(maxRad * 1.15, rad + hoverBoost * 0.42);
            target = bHover;
          } else if (darkness > 0.62 || p.isShadowCore || p.edge > 0.46) {
            target = b0;
          } else if (darkness > 0.40 || p.edge > 0.28) {
            target = b1;
          } else if (darkness > 0.22) {
            target = b2;
          } else {
            target = b3;
          }
        } else {
          // Dark-mode luminous halftone: bright areas = big near-opaque #CFE6E1 dots, dark shadows stay dark!
          const lifted = Math.pow(Math.max(0, p.lum), 0.68);
          const tone = Math.min(1, Math.max(0, (lifted - 0.03) / 0.84 + p.edge * 0.14));
          rad = tone * (stepRef.current * 0.54) * p.fade;
          if (rad < 0.14) continue;

          if (hoverBoost > 0.22) {
            rad = Math.min(stepRef.current * 0.56, rad + hoverBoost * 0.42);
            target = bHover;
          } else if (tone > 0.66) {
            target = b0;
          } else if (tone > 0.42) {
            target = b1;
          } else if (tone > 0.2) {
            target = b2;
          } else {
            target = b3;
          }
        }

        // Sub-0.75px dots use rect() (visually indistinguishable from circles on HiDPI, much faster to fill)
        if (rad < 0.72) {
          target.rect(px - rad, py - rad, rad * 2, rad * 2);
        } else {
          target.moveTo(px + rad, py);
          target.arc(px, py, rad, 0, Math.PI * 2);
        }
      }

      if (isLight) {
        targetCtx.fillStyle = 'rgba(42, 26, 18, 0.96)';      // Deep espresso #2A1A12
        targetCtx.fill(b0);
        targetCtx.fillStyle = 'rgba(74, 52, 38, 0.88)';      // Warm dark brown #4A3426
        targetCtx.fill(b1);
        targetCtx.fillStyle = 'rgba(122, 99, 85, 0.72)';     // Muted espresso #7A6355
        targetCtx.fill(b2);
        targetCtx.fillStyle = 'rgba(138, 106, 85, 0.56)';    // Secondary warm brown #8A6A55
        targetCtx.fill(b3);
        targetCtx.fillStyle = 'rgba(194, 80, 15, 0.96)';     // Burnt orange hover flare #C2500F
        targetCtx.fill(bHover);
      } else {
        targetCtx.fillStyle = 'rgba(228, 239, 236, 0.98)';   // Crisp cream highlights #E4EFEC
        targetCtx.fill(b0);
        targetCtx.fillStyle = 'rgba(207, 230, 225, 0.92)';   // Near-opaque aqua-cream midtones #CFE6E1
        targetCtx.fill(b1);
        targetCtx.fillStyle = 'rgba(207, 230, 225, 0.68)';   // Soft aqua-cream shadows #CFE6E1
        targetCtx.fill(b2);
        targetCtx.fillStyle = 'rgba(207, 230, 225, 0.34)';   // Whisper rim dots #CFE6E1
        targetCtx.fill(b3);
        targetCtx.fillStyle = 'rgba(232, 134, 74, 0.98)';    // Orange hover flare #E8864A
        targetCtx.fill(bHover);
      }

      const waveStillActive = nowMs - clickWave.born < 700;
      if (!useOrigin && movingCount === 0 && !pointer.active && !waveStillActive) {
        needsFrame = false;
      }
    };

    const rebuildStaticCache = () => {
      if (!staticCtx || width <= 0 || height <= 0) return;
      staticCanvas.width = Math.floor(width * dpr);
      staticCanvas.height = Math.floor(height * dpr);
      staticCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawBuckets(staticCtx, true);
      staticDirtyRef.current = false;
    };

    const resize = () => {
      const rect = wrapper.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (imgRef.current && imgRef.current.complete) {
        sampleImage(imgRef.current);
      }
    };

    const tick = (now: number) => {
      if (!visible || document.hidden) return;
      if (!dotsRef.current.length) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      if (staticDirtyRef.current) {
        rebuildStaticCache();
        if (!needsFrame && !pointer.active) {
          ctx.clearRect(0, 0, width, height);
          ctx.drawImage(staticCanvas, 0, 0, width, height);
        }
      }

      if (reduced) {
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(staticCanvas, 0, 0, width, height);
        return;
      }

      const waveStillActive = now - clickWave.born < 700;
      if (needsFrame || pointer.active || waveStillActive) {
        drawBuckets(ctx, false, now);
      } else {
        // Crisp cached bitmap at idle (zero jitter, near-zero CPU)
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(staticCanvas, 0, 0, width, height);
      }

      rafId = requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!interactive) return;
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
      } else {
        pointer.active = false;
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onClick = (e: MouseEvent) => {
      if (!interactive) return;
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
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
      } else if (visible) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const obs = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible && !document.hidden) {
          cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(tick);
        } else {
          cancelAnimationFrame(rafId);
        }
      },
      { threshold: 0.01 }
    );

    const img = new Image();
    imgRef.current = img;
    img.onload = () => {
      setLoaded(true);
      resize();
      rebuildStaticCache();
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(staticCanvas, 0, 0, width, height);
    };
    img.src = src;

    resize();
    obs.observe(wrapper);
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('click', onClick, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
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
        className={`block h-full w-full transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  );
}
