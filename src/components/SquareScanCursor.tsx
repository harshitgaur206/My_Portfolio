import { useEffect, useRef, useState } from 'react';

/**
 * Square optical cursor scoped to /about (desktop fine-pointer only).
 * - Idle: subtle rotating square reticle smoothly following the mouse
 * - Hovering any [data-scan-card] box: locks upright, expands into a viewfinder
 *   square, switches to --accent, and displays a tiny "SCANNING" HUD label.
 */
export function SquareScanCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [scanning, setScanning] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;
    setEnabled(true);

    const target = { x: -100, y: -100, visible: false };
    const smooth = { x: -100, y: -100 };
    let angle = 0;
    let isScanning = false;
    let rafId = 0;
    let running = false;

    const startLoop = () => {
      if (!running) {
        running = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      if (!target.visible) {
        smooth.x = e.clientX;
        smooth.y = e.clientY;
        target.visible = true;
      }

      const el = e.target as HTMLElement | null;
      const card = el?.closest('[data-scan-card]') as HTMLElement | null;
      if (card) {
        if (!isScanning) {
          isScanning = true;
          setScanning(true);
        }
      } else if (isScanning) {
        isScanning = false;
        setScanning(false);
      }
      startLoop();
    };

    const onLeave = () => {
      target.visible = false;
      isScanning = false;
      setScanning(false);
      if (cursorRef.current) cursorRef.current.style.opacity = '0';
      running = false;
      cancelAnimationFrame(rafId);
    };

    const tick = () => {
      if (!target.visible) {
        running = false;
        return;
      }
      smooth.x += (target.x - smooth.x) * 0.22;
      smooth.y += (target.y - smooth.y) * 0.22;

      if (cursorRef.current) {
        cursorRef.current.style.opacity = '1';
        if (isScanning) {
          angle += (0 - angle) * 0.25;
        } else {
          angle = (angle + 0.6) % 360;
        }
        cursorRef.current.style.transform = `translate3d(${smooth.x}px, ${smooth.y}px, 0)`;
        const box = cursorRef.current.firstElementChild as HTMLElement | null;
        if (box) {
          box.style.transform = `translate(-50%, -50%) rotate(${angle.toFixed(1)}deg)`;
        }
      }

      const settled =
        isScanning &&
        Math.abs(target.x - smooth.x) < 0.2 &&
        Math.abs(target.y - smooth.y) < 0.2 &&
        Math.abs(angle) < 0.2;
      if (settled) {
        running = false;
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[75] opacity-0 transition-opacity duration-150"
    >
      {/* Simple, clean square cursor: stays minimalist during scanning while the card scans */}
      <div
        className={`relative transition-[width,height,border-color] duration-200 ease-out ${
          scanning
            ? 'h-5 w-5 border border-accent/90 bg-transparent'
            : 'h-[18px] w-[18px] border border-ink/55 bg-transparent'
        }`}
      >
        <span
          className={`absolute top-1/2 left-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors ${
            scanning ? 'bg-accent' : 'bg-star'
          }`}
        />
      </div>
    </div>
  );
}
