import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTheme } from '../context/ThemeContext';

interface Ripple {
  x: number;
  y: number;
  born: number;
}

/**
 * Interactive, moving Canvas dot matrix synced to Bright & Dark theme tokens.
 * - Clearly visible dot grid in both themes
 * - Subtle diagonal ambient wave so the field stays alive even when idle
 * - Magnetic cursor field: dots grow, displace gently, and glow in --accent / --star
 * - Click anywhere in the hero to emit an expanding ripple wave
 * - Subtle rotating [ · ] viewfinder reticle tracks pointer gently on desktop
 */
export function InteractiveDotMatrix() {
  const { theme } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reticleRef = useRef<HTMLDivElement>(null);
  const [reduced, setReduced] = useState(false);

  const paletteRef = useRef({
    baseRgb: '207, 230, 225',
    accentRgb: '232, 134, 74',
    starRgb: '63, 184, 192',
    baseAlpha: 0.14,
  });

  // Sync palette synchronously BEFORE paint so dots never clash with the new theme background
  useLayoutEffect(() => {
    const isLight = theme === 'light';
    paletteRef.current = isLight
      ? {
          baseRgb: '42, 26, 18',
          accentRgb: '178, 69, 9',
          starRgb: '111, 83, 64',
          baseAlpha: 0.13,
        }
      : {
          baseRgb: '207, 230, 225',
          accentRgb: '232, 134, 74',
          starRgb: '63, 184, 192',
          baseAlpha: 0.14,
        };
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, [theme]);

  useEffect(() => {
    const lowPower =
      typeof navigator !== 'undefined' &&
      ((navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) ||
        ('deviceMemory' in navigator && Number((navigator as { deviceMemory?: number }).deviceMemory) <= 2));
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || lowPower) {
      setReduced(true);
      return;
    }

    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let isMobile = window.innerWidth < 768;
    let rafId = 0;
    let lastFrameTime = 0;
    let visible = true;

    const targetPointer = { x: -9999, y: -9999, active: false };
    const smoothPointer = { x: -9999, y: -9999 };
    const ripples: Ripple[] = [];
    let angle = 0;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      width = rect.width;
      height = rect.height;
      isMobile = window.innerWidth < 768;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isMobile) return;
      const rect = container.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;

      if (inside) {
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        if (!targetPointer.active) {
          smoothPointer.x = px;
          smoothPointer.y = py;
        }
        targetPointer.x = px;
        targetPointer.y = py;
        targetPointer.active = true;
      } else {
        targetPointer.active = false;
      }
    };

    const onPointerLeave = () => {
      targetPointer.active = false;
    };

    const onClick = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      if (!inside) return;
      ripples.push({ x: e.clientX - rect.left, y: e.clientY - rect.top, born: performance.now() });
      if (ripples.length > 4) ripples.shift();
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

    const tick = (now: number) => {
      if (!visible || document.hidden) return;
      const minInterval = isMobile ? 1000 / 30 : 1000 / 60;
      if (now - lastFrameTime < minInterval) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      lastFrameTime = now;
      const pal = paletteRef.current;
      ctx.clearRect(0, 0, width, height);

      // Smoothly chase pointer so motion feels weighted & silky
      if (targetPointer.active) {
        smoothPointer.x += (targetPointer.x - smoothPointer.x) * 0.16;
        smoothPointer.y += (targetPointer.y - smoothPointer.y) * 0.16;
      }

      // Update floating corner-bracket reticle
      if (reticleRef.current) {
        if (!isMobile && targetPointer.active) {
          angle = (angle + 0.45) % 360;
          reticleRef.current.style.opacity = '0.78';
          reticleRef.current.style.transform = `translate3d(${smoothPointer.x - 19}px, ${smoothPointer.y - 19}px, 0) rotate(${angle.toFixed(1)}deg)`;
        } else {
          reticleRef.current.style.opacity = '0';
        }
      }

      // Prune finished click ripples (> 1400ms)
      while (ripples.length && now - ripples[0].born > 1400) {
        ripples.shift();
      }

      const spacing = isMobile ? 38 : 34;
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;
      const offsetX = ((width - (cols - 1) * spacing) / 2);
      const offsetY = ((height - (rows - 1) * spacing) / 2);

      // Gentle slow ambient drift offset
      const driftX = Math.sin(now * 0.00035) * 4;
      const driftY = Math.cos(now * 0.00028) * 3;
      const t = now * 0.0014;
      const influenceRadius = 190;
      const influenceSq = influenceRadius * influenceRadius;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const baseX = offsetX + c * spacing + driftX;
          const baseY = offsetY + r * spacing + driftY;

          // Subtle diagonal ambient shimmer wave across the grid
          const wave = Math.sin(t + c * 0.32 + r * 0.24) * 0.5 + 0.5;
          let x = baseX + Math.sin(t * 0.65 + r * 0.35) * 1.3;
          let y = baseY + Math.cos(t * 0.6 + c * 0.35) * 1.3;
          let radius = 0.95 + wave * 0.28;
          let alpha = pal.baseAlpha * (0.62 + wave * 0.45);
          let rgb = pal.baseRgb;

          // Cursor proximity magnetic glow + gentle displacement
          if (!isMobile && targetPointer.active) {
            const dx = baseX - smoothPointer.x;
            const dy = baseY - smoothPointer.y;
            const dSq = dx * dx + dy * dy;

            if (dSq < influenceSq) {
              const dist = Math.sqrt(dSq);
              const k = 1 - dist / influenceRadius;
              const eased = k * k * (3 - 2 * k); // smoothstep

              // Push slightly outward for tactile magnetic feel
              if (dist > 0.1) {
                const push = eased * 8.5;
                x += (dx / dist) * push;
                y += (dy / dist) * push;
              }

              radius += eased * 1.65;
              alpha = Math.min(0.95, alpha + eased * 0.68);
              rgb = k > 0.38 ? pal.accentRgb : pal.starRgb;
            }
          }

          // Expanding click ripple waves
          for (let i = 0; i < ripples.length; i++) {
            const rp = ripples[i];
            const age = (now - rp.born) / 1400;
            const ringR = age * 460;
            const dx = baseX - rp.x;
            const dy = baseY - rp.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const band = Math.max(0, 1 - Math.abs(dist - ringR) / 48);
            if (band > 0) {
              const strength = band * (1 - age);
              radius += strength * 1.8;
              alpha = Math.min(0.98, alpha + strength * 0.72);
              rgb = age < 0.45 ? pal.accentRgb : pal.starRgb;
            }
          }

          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    resize();
    obs.observe(container);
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
  }, []);

  return (
    <div ref={containerRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {reduced ? (
        <div
          className="h-full w-full"
          style={{
            backgroundImage: 'radial-gradient(rgba(var(--particle-rgb), 0.14) 1px, transparent 1px)',
            backgroundSize: '34px 34px',
          }}
        />
      ) : (
        <>
          <canvas ref={canvasRef} className="block h-full w-full" />
          {/* Delicate rotating viewfinder reticle tracking cursor smoothly inside hero */}
          <div
            ref={reticleRef}
            className="absolute top-0 left-0 h-[38px] w-[38px] opacity-0 transition-opacity duration-200 will-change-transform"
          >
            <svg viewBox="0 0 38 38" className="h-full w-full">
              <path
                d="M4 12 V4 H12 M26 4 H34 V12 M34 26 V34 H26 M12 34 H4 V26"
                fill="none"
                stroke="var(--text)"
                strokeOpacity="0.8"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="19" cy="19" r="1.8" fill="var(--accent)" />
            </svg>
          </div>
        </>
      )}
    </div>
  );
}
