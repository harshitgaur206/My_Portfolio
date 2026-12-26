import { useEffect, useLayoutEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

const MULTILINGUAL_GLYPHS = [
  // Korean (Hangul)
  '하', '르', '싯', '가', '우', '르', '시', '스', '템', '빛', '별', '길',
  // Japanese (Katakana)
  'ハ', 'ル', 'シ', 'ッ', 'ト', 'ガ', 'ウ', 'ル', 'ホ', 'シ', 'セ', 'ン',
  // Hindi (Devanagari)
  'ह', 'र्षि', 'त', 'गौ', 'ड़', 'द', 'श', 'म', 'न',
  // Cyrillic
  'Х', 'А', 'Р', 'Ш', 'И', 'Т', 'Г', 'У', 'Д', 'К',
  // Coordinates / binary
  '0', '1', '·', '+',
];

interface ColumnState {
  y: number;
  speed: number;
  charIdx: number;
  trailLen: number;
  alpha: number;
}

/**
 * Enlarged, softly visible, cursor-interactive vertical multilingual glyph matrix
 * (Korean, Japanese, Hindi, Cyrillic). Syncs synchronously to Bright & Dark modes.
 */
export function SubtleGlyphMatrix({ className = '' }: { className?: string }) {
  const { theme } = useTheme();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const paletteRef = useRef({
    rgb: '207, 230, 225',
    accentRgb: '63, 184, 192',
    starRgb: '232, 134, 74',
    baseAlpha: 0.125,
    headAlpha: 0.25,
  });

  useLayoutEffect(() => {
    const isLight = theme === 'light';
    paletteRef.current = isLight
      ? {
          rgb: '42, 26, 18',
          accentRgb: '178, 69, 9',
          starRgb: '111, 83, 64',
          baseAlpha: 0.115,
          headAlpha: 0.24,
        }
      : {
          rgb: '207, 230, 225',
          accentRgb: '63, 184, 192',
          starRgb: '232, 134, 74',
          baseAlpha: 0.125,
          headAlpha: 0.26,
        };
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, [theme]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lowPower =
      typeof navigator !== 'undefined' &&
      ((navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) ||
        ('deviceMemory' in navigator && Number((navigator as { deviceMemory?: number }).deviceMemory) <= 2));
    let width = 0;
    let height = 0;
    let dpr = 1;
    let isMobile = window.innerWidth < 768;
    let rafId = 0;
    let visible = true;
    let lastTime = performance.now();
    let lastFrameTime = 0;

    const targetPtr = { x: -9999, y: -9999, active: false };
    const smoothPtr = { x: -9999, y: -9999 };

    // Enlarged airy spacing for crisp enlarged multilingual letters
    const colWidth = 42;
    const rowHeight = 34;
    let columns: ColumnState[] = [];

    const initColumns = () => {
      const count = Math.max(8, Math.ceil(width / colWidth));
      columns = Array.from({ length: count }, (_, idx) => ({
        y: Math.random() * height - height * 0.3,
        speed: 16 + Math.random() * 20,
        charIdx: (idx * 7 + Math.floor(Math.random() * MULTILINGUAL_GLYPHS.length)) % MULTILINGUAL_GLYPHS.length,
        trailLen: 6 + Math.floor(Math.random() * 6),
        alpha: 0.55 + Math.random() * 0.45,
      }));
    };

    const resize = () => {
      const rect = wrapper.getBoundingClientRect();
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
      initColumns();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || isMobile) return;
      const rect = wrapper.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      if (inside) {
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        if (!targetPtr.active) {
          smoothPtr.x = px;
          smoothPtr.y = py;
        }
        targetPtr.x = px;
        targetPtr.y = py;
        targetPtr.active = true;
      } else {
        targetPtr.active = false;
      }
    };

    const onPointerLeave = () => {
      targetPtr.active = false;
    };

    const drawStatic = () => {
      const pal = paletteRef.current;
      ctx.clearRect(0, 0, width, height);
      ctx.font = `600 18px 'Noto Sans KR', 'Noto Sans JP', 'Noto Sans Devanagari', 'JetBrains Mono', monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const cols = Math.ceil(width / colWidth);
      const rows = Math.ceil(height / rowHeight);
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          if ((c + r) % 2 !== 0) continue;
          const g = MULTILINGUAL_GLYPHS[(c * 5 + r * 3) % MULTILINGUAL_GLYPHS.length];
          ctx.fillStyle = `rgba(${pal.rgb}, ${(pal.baseAlpha * 0.72).toFixed(3)})`;
          ctx.fillText(g, c * colWidth + colWidth / 2, r * rowHeight + rowHeight / 2);
        }
      }
    };

    const tick = (now: number) => {
      if (!visible || document.hidden) return;
      if (reduced || lowPower) {
        drawStatic();
        return;
      }

      const minInterval = isMobile ? 1000 / 30 : 1000 / 60;
      if (now - lastFrameTime < minInterval) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      lastFrameTime = now;

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (targetPtr.active) {
        smoothPtr.x += (targetPtr.x - smoothPtr.x) * 0.18;
        smoothPtr.y += (targetPtr.y - smoothPtr.y) * 0.18;
      }

      const pal = paletteRef.current;
      const radius = 175;
      const radiusSq = radius * radius;
      ctx.clearRect(0, 0, width, height);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (let c = 0; c < columns.length; c++) {
        const col = columns[c];
        col.y += col.speed * dt;

        if (Math.random() < dt * 1.5) {
          col.charIdx = (col.charIdx + 1) % MULTILINGUAL_GLYPHS.length;
        }

        const baseX = c * colWidth + colWidth / 2;

        for (let t = 0; t < col.trailLen; t++) {
          const py = col.y - t * rowHeight;
          if (py < -rowHeight || py > height + rowHeight) continue;

          const glyph = MULTILINGUAL_GLYPHS[(col.charIdx + t * 3) % MULTILINGUAL_GLYPHS.length];
          const fade = 1 - t / col.trailLen;

          let drawX = baseX;
          let size = 18;
          let rgb = t === 0 ? pal.accentRgb : pal.rgb;
          let alpha = t === 0 ? pal.headAlpha * col.alpha : pal.baseAlpha * fade * col.alpha;

          // Cursor proximity: illuminate, enlarge subtly, and nudge glyphs cleanly
          if (targetPtr.active) {
            const dx = baseX - smoothPtr.x;
            const dy = py - smoothPtr.y;
            const dSq = dx * dx + dy * dy;
            if (dSq < radiusSq) {
              const dist = Math.sqrt(dSq) || 0.001;
              const k = 1 - dist / radius;
              const ease = k * k * (3 - 2 * k);

              drawX += (dx / dist) * ease * 9;
              size = 18 + Math.round(ease * 5);
              alpha = Math.min(0.84, alpha + ease * 0.62);
              rgb = k > 0.36 ? pal.accentRgb : pal.starRgb;
            }
          }

          ctx.font = `600 ${size}px 'Noto Sans KR', 'Noto Sans JP', 'Noto Sans Devanagari', 'JetBrains Mono', monospace`;
          ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
          ctx.fillText(glyph, drawX, py);
        }

        if (col.y - col.trailLen * rowHeight > height) {
          col.y = -rowHeight * (1 + Math.random() * 3.5);
          col.speed = 16 + Math.random() * 20;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    const obs = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
        if (visible && !document.hidden) {
          cancelAnimationFrame(rafId);
          lastTime = performance.now();
          rafId = requestAnimationFrame(tick);
        } else {
          cancelAnimationFrame(rafId);
        }
      },
      { threshold: 0.01 }
    );

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
      } else if (visible) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    resize();
    obs.observe(wrapper);
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    document.addEventListener('visibilitychange', onVisibility);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <div ref={wrapperRef} aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
