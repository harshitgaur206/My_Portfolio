import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTheme } from '../context/ThemeContext';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  accentStar: boolean;
  alpha: number;
}

interface ParticleBackgroundProps {
  className?: string;
  densityScale?: number;
}

/**
 * Lightweight custom Canvas constellation field synced to Light / Dark theme tokens.
 * - Dark mode: white stars, purple highlight stars, bluish constellation links
 * - Bright mode: espresso ink dots, burnt orange highlight stars, terracotta links
 */
export function ParticleBackground({ className = '', densityScale = 1 }: ParticleBackgroundProps) {
  const { theme } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const paletteRef = useRef({
    particleRgb: '207, 230, 225',
    accentStarRgb: '232, 134, 74',
    lineRgb: '63, 184, 192',
    lineBaseAlpha: 0.15,
    grabAlpha: 0.30,
  });
  const [staticFallback, setStaticFallback] = useState(false);

  // Sync canvas colors synchronously BEFORE paint so stars/links never clash during theme toggle
  useLayoutEffect(() => {
    const isLight = theme === 'light';
    paletteRef.current = isLight
      ? {
          particleRgb: '42, 26, 18',
          accentStarRgb: '194, 80, 15',
          lineRgb: '138, 106, 85',
          lineBaseAlpha: 0.14,
          grabAlpha: 0.30,
        }
      : {
          particleRgb: '207, 230, 225',
          accentStarRgb: '232, 134, 74',
          lineRgb: '63, 184, 192',
          lineBaseAlpha: 0.15,
          grabAlpha: 0.30,
        };
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, [theme]);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lowPower =
      typeof navigator !== 'undefined' &&
      ((navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) ||
        ('deviceMemory' in navigator && Number((navigator as { deviceMemory?: number }).deviceMemory) <= 2));

    if (reducedMotion || lowPower) {
      setStaticFallback(true);
      return;
    }

    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setStaticFallback(true);
      return;
    }

    let width = 0;
    let height = 0;
    let dpr = 1;
    let isMobile = window.innerWidth < 768;
    let particles: Particle[] = [];
    let rafId = 0;
    let lastFrameTime = 0;
    let visible = true;

    const pointer = { x: -9999, y: -9999, active: false };

    const createParticles = () => {
      const baseCount = isMobile ? 30 : 80;
      const count = Math.max(16, Math.round(baseCount * densityScale));
      const speed = isMobile ? 0.15 : 0.2;

      particles = Array.from({ length: count }, (_, idx) => {
        const accentStar = idx % 8 === 0;
        const angle = Math.random() * Math.PI * 2;
        const mag = (0.45 + Math.random() * 0.55) * speed;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: Math.cos(angle) * mag,
          vy: Math.sin(angle) * mag,
          radius: accentStar ? 2.6 + Math.random() * 0.6 : 1 + Math.random() * 1.1,
          accentStar,
          alpha: accentStar ? 0.85 : 0.36 + Math.random() * 0.44,
        };
      });
    };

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
      createParticles();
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
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
      } else if (visible) {
        lastFrameTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const isIntersecting = entries[0]?.isIntersecting ?? true;
        visible = isIntersecting;
        if (visible && !document.hidden) {
          cancelAnimationFrame(rafId);
          lastFrameTime = performance.now();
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

      const linkDist = isMobile ? 90 : 120;
      const linkDistSq = linkDist * linkDist;
      const grabDist = 160;
      const grabDistSq = grabDist * grabDist;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -8) p.x = width + 8;
        else if (p.x > width + 8) p.x = -8;
        if (p.y < -8) p.y = height + 8;
        else if (p.y > height + 8) p.y = -8;
      }

      ctx.lineWidth = 1;
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dSq = dx * dx + dy * dy;
          if (dSq < linkDistSq) {
            const strength = 1 - Math.sqrt(dSq) / linkDist;
            ctx.strokeStyle = `rgba(${pal.lineRgb}, ${(pal.lineBaseAlpha * strength).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        if (!isMobile && pointer.active) {
          const dx = a.x - pointer.x;
          const dy = a.y - pointer.y;
          const dSq = dx * dx + dy * dy;
          if (dSq < grabDistSq) {
            const strength = 1 - Math.sqrt(dSq) / grabDist;
            ctx.strokeStyle = `rgba(${pal.lineRgb}, ${(pal.grabAlpha * strength).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.accentStar
          ? `rgba(${pal.accentStarRgb}, ${p.alpha})`
          : `rgba(${pal.particleRgb}, ${p.alpha})`;
        ctx.fill();
      }

      rafId = requestAnimationFrame(tick);
    };

    resize();
    observer.observe(container);
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    document.addEventListener('visibilitychange', onVisibility);

    lastFrameTime = performance.now();
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [densityScale]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {staticFallback ? (
        <div className="static-starfield h-full w-full" />
      ) : (
        <>
          <div className="hero-nebula absolute inset-0" />
          <canvas ref={canvasRef} className="block h-full w-full" />
        </>
      )}
    </div>
  );
}
