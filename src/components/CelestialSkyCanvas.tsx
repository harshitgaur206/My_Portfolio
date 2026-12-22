import { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  r: number;
  depth: number;
  twinkleSpeed: number;
  phase: number;
  isAccent: boolean;
}

interface Meteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  life: number;
  maxLife: number;
}

function readPalette() {
  const styles = getComputedStyle(document.documentElement);
  return {
    starRgb: styles.getPropertyValue('--particle-rgb').trim() || '207, 230, 225',
    accentRgb: styles.getPropertyValue('--particle-accent-rgb').trim() || '232, 134, 74',
    lineRgb: styles.getPropertyValue('--line-rgb').trim() || '63, 184, 192',
  };
}

export function CelestialSkyCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    let w = 0;
    let h = 0;
    let stars: Star[] = [];
    let meteors: Meteor[] = [];
    let nextMeteorAt = 2400;
    let elapsed = 0;
    let lastNow = performance.now();
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };

    let palette = readPalette();
    const themeObserver = new MutationObserver(() => {
      palette = readPalette();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class'],
    });

    const buildStars = () => {
      const count = Math.min(130, Math.max(55, Math.floor((w * h) / 14000)));
      stars = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.7 + Math.random() * 1.65,
        depth: 0.25 + Math.random() * 0.9,
        twinkleSpeed: 0.0012 + Math.random() * 0.0028,
        phase: Math.random() * Math.PI * 2,
        isAccent: i % 5 === 0,
      }));
    };

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      w = Math.max(300, Math.round(rect.width));
      h = Math.max(300, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildStars();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(parent);

    const onPointerMove = (e: PointerEvent) => {
      const rect = parent.getBoundingClientRect();
      mouse.targetX = ((e.clientX - rect.left) / Math.max(1, w) - 0.5) * 28;
      mouse.targetY = ((e.clientY - rect.top) / Math.max(1, h) - 0.5) * 20;
    };

    const onPointerLeave = () => {
      mouse.targetX = 0;
      mouse.targetY = 0;
    };

    parent.addEventListener('pointermove', onPointerMove, { passive: true });
    parent.addEventListener('pointerleave', onPointerLeave);

    let rafId = 0;

    const render = (now: number) => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dt = Math.min(48, Math.max(4, now - lastNow));
      lastNow = now;
      elapsed += dt;

      // Smooth parallax easing
      mouse.x += (mouse.targetX - mouse.x) * 0.04;
      mouse.y += (mouse.targetY - mouse.y) * 0.04;

      ctx.clearRect(0, 0, w, h);

      // Twinkling stars with depth parallax
      for (const s of stars) {
        const px = (s.x - mouse.x * s.depth + w) % w;
        const py = (s.y - mouse.y * s.depth + h) % h;
        const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(elapsed * s.twinkleSpeed + s.phase));

        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.isAccent
          ? `rgba(${palette.accentRgb}, ${0.52 * twinkle})`
          : `rgba(${palette.starRgb}, ${0.44 * twinkle})`;
        ctx.fill();

        // Subtle cross sparkle on brightest accent stars
        if (s.isAccent && s.r > 1.75 && twinkle > 0.72) {
          ctx.strokeStyle = `rgba(${palette.accentRgb}, ${0.28 * twinkle})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(px - 4.5, py);
          ctx.lineTo(px + 4.5, py);
          ctx.moveTo(px, py - 4.5);
          ctx.lineTo(px, py + 4.5);
          ctx.stroke();
        }
      }

      // Periodic shooting stars / meteors
      if (elapsed >= nextMeteorAt) {
        const startX = Math.random() * w * 0.75;
        const startY = Math.random() * h * 0.4;
        const angle = 0.45 + Math.random() * 0.28;
        const speed = 7.5 + Math.random() * 4;
        meteors.push({
          x: startX,
          y: startY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          len: 75 + Math.random() * 55,
          life: 0,
          maxLife: 44 + Math.random() * 20,
        });
        nextMeteorAt = elapsed + 2800 + Math.random() * 3400;
      }

      const aliveMeteors: Meteor[] = [];
      for (const m of meteors) {
        m.x += m.vx;
        m.y += m.vy;
        m.life += 1;
        const progress = m.life / m.maxLife;
        if (progress < 1) {
          const alpha = progress < 0.2 ? progress / 0.2 : 1 - (progress - 0.2) / 0.8;
          const tailX = m.x - (m.vx / Math.hypot(m.vx, m.vy)) * m.len;
          const tailY = m.y - (m.vy / Math.hypot(m.vx, m.vy)) * m.len;

          const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
          grad.addColorStop(0, `rgba(${palette.accentRgb}, ${alpha * 0.85})`);
          grad.addColorStop(0.35, `rgba(${palette.lineRgb}, ${alpha * 0.4})`);
          grad.addColorStop(1, `rgba(${palette.lineRgb}, 0)`);

          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.6;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();

          ctx.fillStyle = `rgba(${palette.starRgb}, ${alpha})`;
          ctx.beginPath();
          ctx.arc(m.x, m.y, 1.8, 0, Math.PI * 2);
          ctx.fill();

          aliveMeteors.push(m);
        }
      }
      meteors = aliveMeteors;

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      themeObserver.disconnect();
      parent.removeEventListener('pointermove', onPointerMove);
      parent.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  );
}
