import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { ParticlePortrait } from './ParticlePortrait';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Projected {
  x: number;
  y: number;
  z: number;
  scale: number;
}

const NODE_COUNT = 78;
const OCT_VERTS: Vec3[] = [
  { x: 0, y: 0.44, z: 0 },
  { x: 0, y: -0.44, z: 0 },
  { x: 0.36, y: 0, z: 0 },
  { x: -0.36, y: 0, z: 0 },
  { x: 0, y: 0, z: 0.36 },
  { x: 0, y: 0, z: -0.36 },
];
const OCT_EDGES: [number, number][] = [
  [0, 2], [0, 3], [0, 4], [0, 5],
  [1, 2], [1, 3], [1, 4], [1, 5],
  [2, 4], [4, 3], [3, 5], [5, 2],
];

interface Interactive3DOrbProps {
  className?: string;
  onUnlockChange?: (unlocked: boolean) => void;
  /** Render purely the spinning 3D astrolabe sphere with no lock or portrait reveal. */
  ambientOnly?: boolean;
}

/**
 * Refined 3D celestial astrolabe & geodesic constellation sphere with a center Lock.
 * - Gentle continuous up/down levitation
 * - Move cursor close to center lock (or tap on touch devices) to unlock:
 *   the 3D orb vanishes smoothly and reveals the Home page ultra-fine dot portrait!
 * - Move away from the frame to re-lock gracefully.
 */
export function Interactive3DOrb({ className = '', onUnlockChange, ambientOnly = false }: Interactive3DOrbProps) {
  const { theme } = useTheme();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [nearLock, setNearLock] = useState(false);
  const unlockedRef = useRef(false);

  const paletteRef = useRef({
    inkRgb: '228, 239, 236',
    accentRgb: '63, 184, 192',
    starRgb: '232, 134, 74',
    glowColor: 'rgba(15, 58, 59, 0.32)',
  });

  useEffect(() => {
    unlockedRef.current = unlocked;
    onUnlockChange?.(unlocked);
  }, [unlocked, onUnlockChange]);

  useLayoutEffect(() => {
    const isLight = theme === 'light';
    paletteRef.current = isLight
      ? {
          inkRgb: '42, 26, 18',
          accentRgb: '178, 69, 9',
          starRgb: '111, 83, 64',
          glowColor: 'rgba(178, 69, 9, 0.10)',
        }
      : {
          inkRgb: '228, 239, 236',
          accentRgb: '63, 184, 192',
          starRgb: '232, 134, 74',
          glowColor: 'rgba(15, 58, 59, 0.35)',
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

    // Higher-density Fibonacci geodesic sphere
    const verts: Vec3[] = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < NODE_COUNT; i++) {
      const y = 1 - (i / (NODE_COUNT - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      verts.push({ x: Math.cos(theta) * r, y, z: Math.sin(theta) * r });
    }

    const edges: [number, number][] = [];
    for (let i = 0; i < verts.length; i++) {
      for (let j = i + 1; j < verts.length; j++) {
        const dx = verts[i].x - verts[j].x;
        const dy = verts[i].y - verts[j].y;
        const dz = verts[i].z - verts[j].z;
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (d < 0.45) edges.push([i, j]);
      }
    }

    const makeRing = (tiltX: number, tiltZ: number, radius: number, segments = 84): Vec3[] => {
      const pts: Vec3[] = [];
      const cx = Math.cos(tiltX);
      const sx = Math.sin(tiltX);
      const cz = Math.cos(tiltZ);
      const sz = Math.sin(tiltZ);
      for (let i = 0; i < segments; i++) {
        const a = (i / segments) * Math.PI * 2;
        const x0 = Math.cos(a) * radius;
        const z0 = Math.sin(a) * radius;
        const y1 = -z0 * sx;
        const z1 = z0 * cx;
        pts.push({
          x: x0 * cz - y1 * sz,
          y: x0 * sz + y1 * cz,
          z: z1,
        });
      }
      return pts;
    };

    const ringPrimary = makeRing(0.56, 0.34, 1.24);
    const ringSecondary = makeRing(-0.74, -0.46, 1.13);
    const ringEquator = makeRing(0.16, -0.22, 1.32, 72);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let visible = true;

    let rotX = 0.22;
    let rotY = 0;
    let velX = 0;
    let velY = 0.0048;
    let hoverTiltX = 0;
    let hoverTiltY = 0;
    let dragging = false;
    let lastDragX = 0;
    let lastDragY = 0;
    let orbitT = 0;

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
    };

    const rotateAndProject = (v: Vec3, ax: number, ay: number, radiusPx: number, cx: number, cy: number): Projected => {
      const cosY = Math.cos(ay);
      const sinY = Math.sin(ay);
      const cosX = Math.cos(ax);
      const sinX = Math.sin(ax);

      const x1 = v.x * cosY + v.z * sinY;
      const z1 = -v.x * sinY + v.z * cosY;
      const y2 = v.y * cosX - z1 * sinX;
      const z2 = v.y * sinX + z1 * cosX;

      const fov = 3.25;
      const scale = fov / (fov - z2);
      return {
        x: cx + x1 * radiusPx * scale,
        y: cy + y2 * radiusPx * scale,
        z: z2,
        scale,
      };
    };

    const renderFrame = () => {
      const pal = paletteRef.current;
      const cx = width * 0.5;
      const cy = height * 0.5;
      const radiusPx = Math.min(width, height) * 0.34;

      ctx.clearRect(0, 0, width, height);

      // Soft atmospheric aura
      const grad = ctx.createRadialGradient(cx, cy, radiusPx * 0.06, cx, cy, radiusPx * 1.25);
      grad.addColorStop(0, pal.glowColor);
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, radiusPx * 1.25, 0, Math.PI * 2);
      ctx.fill();

      const ax = rotX + hoverTiltX;
      const ay = rotY + hoverTiltY;

      // Dashed celestial equator ring
      const eqProj = ringEquator.map((p) => rotateAndProject(p, ax, ay, radiusPx, cx, cy));
      ctx.lineWidth = 0.9;
      for (let i = 0; i < eqProj.length; i += 2) {
        const a = eqProj[i];
        const b = eqProj[(i + 1) % eqProj.length];
        const depth = Math.max(0.05, Math.min(0.45, ((a.z + b.z) * 0.5 + 1.35) / 2.7));
        ctx.strokeStyle = `rgba(${pal.inkRgb}, ${(depth * 0.72).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      // Smooth solid orbital rings with trailing glow beads
      const drawRing = (pts: Vec3[], rgb: string, markerPhase: number, beadRgb: string) => {
        const proj = pts.map((p) => rotateAndProject(p, ax, ay, radiusPx, cx, cy));
        for (let i = 0; i < proj.length; i++) {
          const a = proj[i];
          const b = proj[(i + 1) % proj.length];
          const depth = Math.max(0.08, Math.min(0.76, ((a.z + b.z) * 0.5 + 1.28) / 2.5));
          ctx.strokeStyle = `rgba(${rgb}, ${(depth * 0.92).toFixed(3)})`;
          ctx.lineWidth = depth > 0.45 ? 1.35 : 0.9;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        const idx = Math.floor((((markerPhase % 1) + 1) % 1) * proj.length);
        const m = proj[idx];
        const mAlpha = Math.max(0.35, Math.min(1, (m.z + 1.3) / 2.4));
        ctx.fillStyle = `rgba(${beadRgb}, ${(mAlpha * 0.25).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, 7.2 * m.scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(${beadRgb}, ${mAlpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, 3.0 * m.scale, 0, Math.PI * 2);
        ctx.fill();
      };

      drawRing(ringPrimary, pal.accentRgb, orbitT * 0.14, pal.starRgb);
      drawRing(ringSecondary, pal.starRgb, -orbitT * 0.10 + 0.45, pal.accentRgb);

      // Refined 78-node geodesic sphere
      const pVerts = verts.map((v) => rotateAndProject(v, ax, ay, radiusPx, cx, cy));
      ctx.lineWidth = 0.72;
      for (let i = 0; i < edges.length; i++) {
        const a = pVerts[edges[i][0]];
        const b = pVerts[edges[i][1]];
        const avgZ = (a.z + b.z) * 0.5;
        const alpha = Math.max(0.03, Math.min(0.34, (avgZ + 1.1) * 0.17));
        ctx.strokeStyle = `rgba(${pal.inkRgb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      for (let i = 0; i < pVerts.length; i++) {
        const p = pVerts[i];
        const depth = Math.max(0.14, Math.min(0.95, (p.z + 1.15) / 2.2));
        const isStar = i % 9 === 0;
        const isAccent = i % 5 === 0 && !isStar;
        const rgb = isStar ? pal.starRgb : isAccent ? pal.accentRgb : pal.inkRgb;
        const rad = (isStar ? 2.25 : isAccent ? 1.7 : 1.18) * p.scale;

        ctx.fillStyle = `rgba(${rgb}, ${depth.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
        ctx.fill();
      }

      // Inner counter-rotating octahedron cage framing the central lock
      const coreProj = OCT_VERTS.map((v) =>
        rotateAndProject(v, -ax * 1.1 + orbitT * 0.35, -ay * 1.3 + orbitT * 0.45, radiusPx, cx, cy)
      );
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = `rgba(${pal.accentRgb}, 0.85)`;
      for (let i = 0; i < OCT_EDGES.length; i++) {
        const a = coreProj[OCT_EDGES[i][0]];
        const b = coreProj[OCT_EDGES[i][1]];
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    };

    const tick = () => {
      if (!visible || document.hidden) return;
      if (!reduced) {
        if (!dragging) {
          rotY += velY;
          rotX += velX;
          velY += (0.0048 - velY) * 0.03;
          velX *= 0.94;
        }
        orbitT += 0.012;
      }
      if (!unlockedRef.current) {
        renderFrame();
      }
      if (!reduced) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (unlockedRef.current) return;
      dragging = true;
      lastDragX = e.clientX;
      lastDragY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = wrapper.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const distCenter = Math.hypot(e.clientX - cx, e.clientY - cy);
      const insideFrame =
        e.clientX >= rect.left - 18 &&
        e.clientX <= rect.right + 18 &&
        e.clientY >= rect.top - 18 &&
        e.clientY <= rect.bottom + 18;

      if (dragging && !unlockedRef.current) {
        const dx = e.clientX - lastDragX;
        const dy = e.clientY - lastDragY;
        lastDragX = e.clientX;
        lastDragY = e.clientY;
        velY = dx * 0.0075;
        velX = dy * 0.0075;
        rotY += velY;
        rotX += velX;
      }

      // Hovering anywhere over the 3D astrolabe smoothly unlocks & reveals Harshit's portrait!
      const lockTriggerDist = Math.min(rect.width, rect.height) * 0.54;
      if (!unlockedRef.current) {
        if (distCenter < lockTriggerDist) {
          setNearLock(true);
          setUnlocked(true);
        } else {
          setNearLock(false);
        }
      } else if (!insideFrame) {
        // Re-lock smoothly once cursor moves outside the portrait area
        setUnlocked(false);
        setNearLock(false);
      }

      if (!dragging && insideFrame) {
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        hoverTiltY += (nx * 0.52 - hoverTiltY) * 0.14;
        hoverTiltX += (-ny * 0.42 - hoverTiltX) * 0.14;
      } else if (!dragging) {
        hoverTiltY *= 0.9;
        hoverTiltX *= 0.9;
      }
    };

    const onPointerUp = () => {
      dragging = false;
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

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
      } else if (visible) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerEnterOrb = () => {
      if (!unlockedRef.current) {
        setNearLock(true);
        setUnlocked(true);
      }
    };

    const onPointerLeaveOrb = () => {
      setUnlocked(false);
      setNearLock(false);
    };

    resize();
    obs.observe(wrapper);
    window.addEventListener('resize', resize, { passive: true });
    wrapper.addEventListener('pointerdown', onPointerDown);
    wrapper.addEventListener('pointerenter', onPointerEnterOrb);
    wrapper.addEventListener('pointerleave', onPointerLeaveOrb);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    document.addEventListener('visibilitychange', onVisibility);

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
      window.removeEventListener('resize', resize);
      wrapper.removeEventListener('pointerdown', onPointerDown);
      wrapper.removeEventListener('pointerenter', onPointerEnterOrb);
      wrapper.removeEventListener('pointerleave', onPointerLeaveOrb);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <div
      ref={wrapperRef}
      onClick={ambientOnly ? undefined : () => setUnlocked((prev) => !prev)}
      className={`animate-portrait-float relative aspect-square w-full select-none ${
        ambientOnly ? 'pointer-events-none' : 'cursor-pointer'
      } ${className}`}
    >
      {/* Layer 1: 3D Celestial Astrolabe + Center Lock (vanishes smoothly when unlocked) */}
      <div
        className={`absolute inset-0 flex items-center justify-center transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          !ambientOnly && unlocked
            ? 'pointer-events-none scale-110 opacity-0'
            : ambientOnly
              ? 'scale-100 opacity-100'
              : 'scale-100 opacity-100 cursor-grab active:cursor-grabbing'
        }`}
      >
        <canvas ref={canvasRef} className="block h-full w-full" />

        {/* Bespoke minimal optical core lock sigil seamlessly integrated into the 3D astrolabe */}
        {!ambientOnly && (
          <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setUnlocked((prev) => !prev);
          }}
          aria-pressed={unlocked}
          aria-label={unlocked ? 'Lock portrait orb' : 'Unlock portrait'}
          className={`group/lock absolute z-10 flex h-16 w-16 items-center justify-center rounded-full transition-all duration-300 ${
            nearLock ? 'scale-110' : 'scale-100 hover:scale-105'
          }`}
        >
          {/* Delicate segmented targeting ring */}
          <svg
            viewBox="0 0 64 64"
            aria-hidden="true"
            className="absolute inset-0 h-full w-full motion-safe:animate-[spin_14s_linear_infinite]"
          >
            <circle
              cx="32"
              cy="32"
              r="29"
              fill="none"
              stroke="var(--accent)"
              strokeOpacity={nearLock ? '0.9' : '0.45'}
              strokeWidth="1.2"
              strokeDasharray="10 6 3 6"
              strokeLinecap="round"
            />
          </svg>

          {/* Soft translucent core glass disc */}
          <span
            style={{
              backgroundColor: 'var(--surface-header)',
              boxShadow: nearLock ? '0 0 22px var(--accent-soft)' : '0 0 14px rgba(0,0,0,0.12)',
            }}
            className="relative flex h-12 w-12 items-center justify-center rounded-full border border-accent-border/80 backdrop-blur-md transition-colors duration-200 group-hover/lock:border-accent"
          >
            {/* Minimal custom keyhole-padlock SVG (lifts shackle cleanly when approached) */}
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
              <path
                d={nearLock ? 'M8 10V6.5a4 4 0 0 1 7.6-1.6' : 'M8 10V7a4 4 0 0 1 8 0v3'}
                stroke="var(--accent)"
                strokeWidth="1.6"
                strokeLinecap="round"
                className="transition-all duration-200"
              />
              <rect
                x="5.5"
                y="10"
                width="13"
                height="10"
                rx="3"
                fill="var(--surface)"
                stroke="var(--text)"
                strokeOpacity="0.9"
                strokeWidth="1.4"
              />
              <circle cx="12" cy="14.2" r="1.4" fill="var(--star)" />
              <path d="M12 15.6v1.8" stroke="var(--star)" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </span>
        </button>
        )}
      </div>

      {/* Layer 2: Enlarged static Home page dot portrait (no cursor scatter after unlock) */}
      {!ambientOnly && (
        <div
          className={`pointer-events-none absolute -inset-3 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            unlocked ? 'scale-100 opacity-100' : 'scale-92 opacity-0'
          }`}
        >
          <ParticlePortrait
            src="/images/harshit-portrait-mask.jpg"
            interactive={false}
            className="h-full w-full"
          />
        </div>
      )}
    </div>
  );
}
