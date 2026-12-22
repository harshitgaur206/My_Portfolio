import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, Magnet, Orbit, Radio, RotateCcw, Sparkles, Zap } from 'lucide-react';

type FormationId = 'spiral' | 'blackhole' | 'collision' | 'pulsar';
type InteractionMode = 'attract' | 'repel' | 'burst';

interface FormationMeta {
  id: FormationId;
  label: string;
  subtitle: string;
  science: string;
  telemetry: string;
}

const FORMATIONS: FormationMeta[] = [
  {
    id: 'spiral',
    label: 'Spiral Galaxy',
    subtitle: 'Logarithmic density waves',
    science:
      'Spiral arms aren’t solid spokes — they are cosmic traffic jams where gas compresses, sparking bright young blue stars as they pass through.',
    telemetry: 'TYPE SBbc · ~10¹¹ STARS · 105K LY',
  },
  {
    id: 'blackhole',
    label: 'Black Hole',
    subtitle: 'Doppler disk & lensing halo',
    science:
      'Gravity bends spacetime so steeply that light from behind the event horizon arcs over the top and bottom, creating the double photon halo.',
    telemetry: 'EVENT HORIZON · Rₛ = 2GM/c²',
  },
  {
    id: 'collision',
    label: 'Galaxy Merger',
    subtitle: 'Two dwarf spirals dancing',
    science:
      'Because stars are unimaginably far apart, when two galaxies collide almost zero stars actually crash — gravity paints sweeping tidal tails instead.',
    telemetry: 'TIDAL INTERACTION · Δv ≈ 280 km/s',
  },
  {
    id: 'pulsar',
    label: 'Pulsar Nebula',
    subtitle: 'Relativistic twin jets',
    science:
      'A city-sized neutron star spinning dozens of times per second whips magnetic fields into luminous lighthouse beams across thousands of light-years.',
    telemetry: 'SPIN PERIOD · 33 ms · B ≈ 10¹² G',
  },
];

interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  tx: number;
  ty: number;
  tz: number;
  size: number;
  tint: 'ink' | 'accent' | 'star';
  arm: number;
  dist: number;
  angle: number;
  zOff: number;
  role: number; // used for jets/halo/second galaxy
}

interface Palette {
  inkRgb: string;
  accentRgb: string;
  starRgb: string;
  isLight: boolean;
}

function readPalette(): Palette {
  const styles = getComputedStyle(document.documentElement);
  const isLight = document.documentElement.getAttribute('data-theme') === 'light';
  return {
    inkRgb: styles.getPropertyValue('--particle-rgb').trim() || (isLight ? '42, 26, 18' : '207, 230, 225'),
    accentRgb: styles.getPropertyValue('--line-rgb').trim() || (isLight ? '138, 106, 85' : '63, 184, 192'),
    starRgb: styles.getPropertyValue('--particle-accent-rgb').trim() || (isLight ? '194, 80, 15' : '232, 134, 74'),
    isLight,
  };
}

function rgbForTint(pal: Palette, tint: 'ink' | 'accent' | 'star') {
  if (tint === 'accent') return pal.accentRgb;
  if (tint === 'star') return pal.starRgb;
  return pal.inkRgb;
}

const PARTICLE_COUNT = 760;

export function GalaxyPlayground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [formation, setFormation] = useState<FormationId>('spiral');
  const [interaction, setInteraction] = useState<InteractionMode>('attract');
  const [spinSpeed, setSpinSpeed] = useState(1.0);
  const [armCount, setArmCount] = useState(4);
  const [tiltDeg, setTiltDeg] = useState(52);
  const [supernovaCount, setSupernovaCount] = useState(0);

  const stateRef = useRef({
    formation: 'spiral' as FormationId,
    interaction: 'attract' as InteractionMode,
    spinSpeed: 1.0,
    armCount: 4,
    tiltDeg: 52,
    boomPulse: 0,
  });

  useEffect(() => {
    stateRef.current.formation = formation;
    stateRef.current.interaction = interaction;
    stateRef.current.spinSpeed = spinSpeed;
    stateRef.current.armCount = armCount;
    stateRef.current.tiltDeg = tiltDeg;
  }, [formation, interaction, spinSpeed, armCount, tiltDeg]);

  const triggerSupernova = () => {
    stateRef.current.boomPulse = 1;
    setSupernovaCount((c) => c + 1);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let pal = readPalette();
    const obs = new MutationObserver(() => {
      pal = readPalette();
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });

    const particles: Particle[] = Array.from({ length: PARTICLE_COUNT }, (_, i) => {
      const dist = Math.pow(Math.random(), 0.78);
      return {
        x: (Math.random() - 0.5) * 1.6,
        y: (Math.random() - 0.5) * 1.6,
        z: (Math.random() - 0.5) * 0.4,
        vx: 0,
        vy: 0,
        vz: 0,
        tx: 0,
        ty: 0,
        tz: 0,
        size: 0.75 + (1 - dist * 0.45) * (Math.random() * 1.85),
        tint: i % 5 === 0 ? 'star' : i % 3 === 0 ? 'accent' : 'ink',
        arm: i % 12,
        dist,
        angle: (Math.random() - 0.5) * 0.7,
        zOff: (Math.random() - 0.5) * 0.24,
        role: Math.random(),
      };
    });

    let w = 0;
    let h = 0;
    let t = 0;
    let yaw = 0;
    let pitchOffset = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    const pointer = { x: 0, y: 0, active: false, down: false };
    let shockR = 0;
    let shockAlpha = 0;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      w = Math.max(280, Math.round(rect.width));
      h = Math.max(300, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.down = true;
      pointer.active = true;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      if (stateRef.current.interaction === 'burst') {
        stateRef.current.boomPulse = 1;
        setSupernovaCount((c) => c + 1);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
      if (dragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        yaw += dx * 0.008;
        pitchOffset = Math.max(-0.7, Math.min(0.7, pitchOffset + dy * 0.006));
      }
    };

    const onPointerUp = () => {
      dragging = false;
      pointer.down = false;
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.down = false;
      dragging = false;
    };

    const onDoubleClick = () => {
      stateRef.current.boomPulse = 1;
      setSupernovaCount((c) => c + 1);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('dblclick', onDoubleClick);
    window.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointerleave', onPointerLeave);

    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    );
    io.observe(container);

    let rafId = 0;

    const render = () => {
      if (!visible || document.hidden) {
        if (!reduced) rafId = requestAnimationFrame(render);
        return;
      }

      const st = stateRef.current;
      if (!reduced) t += 0.012 * st.spinSpeed;

      // Consume supernova trigger
      if (st.boomPulse > 0) {
        shockR = 12;
        shockAlpha = 0.9;
        for (const p of particles) {
          const mag = Math.hypot(p.x, p.y, p.z) + 0.05;
          const force = 0.055 + Math.random() * 0.075;
          p.vx += (p.x / mag) * force;
          p.vy += (p.y / mag) * force;
          p.vz += (p.z / mag) * force;
        }
        st.boomPulse = 0;
      }

      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.5;
      const cy = h * 0.5;
      const scale = Math.min(w, h) * 0.42;

      const tiltRad = (st.tiltDeg * Math.PI) / 180 + pitchOffset;
      const cosX = Math.cos(tiltRad);
      const sinX = Math.sin(tiltRad);
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);

      // Soft ambient backdrop core glow
      const bgGlow = ctx.createRadialGradient(cx, cy, 2, cx, cy, scale * 1.15);
      bgGlow.addColorStop(0, `rgba(${pal.starRgb}, ${pal.isLight ? 0.14 : 0.24})`);
      bgGlow.addColorStop(0.42, `rgba(${pal.accentRgb}, ${pal.isLight ? 0.06 : 0.11})`);
      bgGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bgGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, scale * 1.15, 0, Math.PI * 2);
      ctx.fill();

      // Update particle target positions based on selected formation
      const projList: { sx: number; sy: number; z: number; size: number; alpha: number; rgb: string }[] = [];

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (st.formation === 'spiral') {
          const arms = Math.max(2, Math.min(6, st.armCount));
          const armBase = ((p.arm % arms) / arms) * Math.PI * 2;
          const r = 0.06 + p.dist * 1.02;
          const swirl = r * 4.2 + p.angle * (0.4 + p.dist * 0.8) + t * (1.2 - p.dist * 0.45);
          p.tx = Math.cos(armBase + swirl) * r;
          p.ty = Math.sin(armBase + swirl) * r;
          p.tz = p.zOff * (1 - p.dist * 0.65);
        } else if (st.formation === 'blackhole') {
          if (p.role < 0.24) {
            // Vertical lensed photon ring halo wrapping over & under the shadow
            const a = (i * 0.17) + t * 2.1;
            const hr = 0.31 + (p.dist * 0.08);
            p.tx = Math.cos(a) * hr;
            p.ty = p.zOff * 0.35;
            p.tz = Math.sin(a) * hr;
          } else {
            // Flat fast Keplerian accretion disk
            const dr = 0.34 + p.dist * 0.8;
            const a = p.arm * 0.9 + p.angle * 3 + t * (2.2 / Math.sqrt(dr));
            p.tx = Math.cos(a) * dr;
            p.ty = Math.sin(a) * dr;
            p.tz = p.zOff * 0.16;
          }
        } else if (st.formation === 'collision') {
          const orbit = t * 0.62;
          const sep = 0.46 + 0.1 * Math.sin(t * 0.9);
          const group = i % 2 === 0 ? 1 : -1;
          const gx = Math.cos(orbit) * sep * group;
          const gy = Math.sin(orbit) * sep * 0.45 * group;
          const gz = Math.sin(orbit) * 0.25 * group;

          const lr = 0.04 + p.dist * 0.56;
          const la = (p.arm % 3) * ((Math.PI * 2) / 3) + lr * 5 + p.angle + t * (group > 0 ? 1.4 : -1.2);
          if (group > 0) {
            p.tx = gx + Math.cos(la) * lr;
            p.ty = gy + Math.sin(la) * lr;
            p.tz = gz + p.zOff * 0.35;
          } else {
            // Tilted second dwarf galaxy
            p.tx = gx + Math.cos(la) * lr * 0.85;
            p.ty = gy + Math.sin(la) * lr * 0.55;
            p.tz = gz + Math.sin(la) * lr * 0.65;
          }
        } else {
          // Pulsar & expanding Ring Nebula
          if (p.role < 0.26) {
            // Relativistic bipolar jets shooting straight up & down
            const sign = i % 2 === 0 ? 1 : -1;
            const jetT = ((p.dist + t * 0.75) % 1);
            const spread = jetT * 0.11;
            p.tx = Math.cos(p.angle * 9 + t * 5) * spread;
            p.ty = Math.sin(p.angle * 9 + t * 5) * spread;
            p.tz = sign * (0.06 + jetT * 1.05);
          } else {
            // Expanding luminous torus shell
            const sr = 0.52 + (p.dist * 0.34) + 0.04 * Math.sin(t * 2 + i);
            const theta = p.role * Math.PI * 2 * 4 + t * 0.6;
            const phi = (p.angle) * 2.1;
            p.tx = Math.cos(theta) * Math.cos(phi) * sr;
            p.ty = Math.sin(theta) * Math.cos(phi) * sr;
            p.tz = Math.sin(phi) * sr * 0.52;
          }
        }

        // Smooth elastic spring toward target formation
        p.vx += (p.tx - p.x) * 0.045;
        p.vy += (p.ty - p.y) * 0.045;
        p.vz += (p.tz - p.z) * 0.045;
        p.vx *= 0.84;
        p.vy *= 0.84;
        p.vz *= 0.84;

        p.x += p.vx;
        p.y += p.vy;
        p.z += p.vz;

        // 3D rotation
        const rx = p.x * cosY + p.z * sinY;
        const rz1 = -p.x * sinY + p.z * cosY;
        const ry = p.y * cosX - rz1 * sinX;
        const rz = p.y * sinX + rz1 * cosX;

        const fov = 2.9;
        const persp = fov / (fov - rz * 0.75);
        let sx = cx + rx * scale * persp;
        let sy = cy + ry * scale * persp;

        // Interactive cursor gravity well (when hovering without dragging in attract/repel)
        if (pointer.active && !dragging && st.interaction !== 'burst') {
          const dx = pointer.x - sx;
          const dy = pointer.y - sy;
          const d = Math.hypot(dx, dy);
          if (d < 130 && d > 5) {
            const strength = (1 - d / 130) * 24 * (st.interaction === 'attract' ? 1 : -1);
            sx += (dx / d) * strength;
            sy += (dy / d) * strength;
          }
        }

        // Doppler color shift for black hole mode
        let rgb = rgbForTint(pal, p.tint);
        let alpha = (pal.isLight ? 0.58 : 0.86) * Math.max(0.28, Math.min(1, (rz + 1.2) * 0.52));
        if (st.formation === 'blackhole') {
          const approaching = rx < 0;
          rgb = approaching ? pal.starRgb : pal.accentRgb;
          alpha *= approaching ? 1.05 : 0.62;
        }

        projList.push({
          sx,
          sy,
          z: rz,
          size: Math.max(0.75, p.size * persp),
          alpha: Math.min(0.96, alpha),
          rgb,
        });
      }

      // Draw far-side particles, then core (black hole shadow or glowing bulge), then near-side
      const back = projList.filter((pt) => pt.z < 0);
      const front = projList.filter((pt) => pt.z >= 0);

      for (const pt of back) {
        ctx.fillStyle = `rgba(${pt.rgb}, ${pt.alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }

      if (st.formation === 'blackhole') {
        const er = scale * 0.27;
        const hole = ctx.createRadialGradient(cx, cy, er * 0.72, cx, cy, er * 1.15);
        hole.addColorStop(0, pal.isLight ? '#1B110B' : '#020205');
        hole.addColorStop(0.84, pal.isLight ? '#1B110B' : '#020205');
        hole.addColorStop(1, `rgba(${pal.accentRgb}, 0)`);
        ctx.fillStyle = hole;
        ctx.beginPath();
        ctx.arc(cx, cy, er * 1.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `rgba(${pal.inkRgb}, 0.72)`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, er * 0.96, 0, Math.PI * 2);
        ctx.stroke();
      } else if (st.formation === 'spiral' || st.formation === 'pulsar') {
        const coreR = scale * (st.formation === 'pulsar' ? 0.14 : 0.22);
        const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR);
        cg.addColorStop(0, `rgba(${pal.inkRgb}, ${pal.isLight ? 0.6 : 0.92})`);
        cg.addColorStop(0.35, `rgba(${pal.starRgb}, 0.45)`);
        cg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const pt of front) {
        ctx.fillStyle = `rgba(${pt.rgb}, ${pt.alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Supernova shockwave ring
      if (shockAlpha > 0.02) {
        shockR += 9;
        shockAlpha *= 0.93;
        ctx.strokeStyle = `rgba(${pal.accentRgb}, ${shockAlpha.toFixed(3)})`;
        ctx.lineWidth = 2.6 * shockAlpha + 0.6;
        ctx.beginPath();
        ctx.arc(cx, cy, shockR, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (!reduced) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      obs.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('dblclick', onDoubleClick);
      window.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  const meta = FORMATIONS.find((f) => f.id === formation) ?? FORMATIONS[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5 }}
      style={{ boxShadow: 'var(--shadow-card)' }}
      className="relative overflow-hidden rounded-[28px] border border-line bg-surface"
    >
      {/* Cognizance-inspired corner targeting reticles */}
      <span aria-hidden="true" className="pointer-events-none absolute top-3 left-3 z-20 h-4 w-4 border-t-2 border-l-2 border-accent/60" />
      <span aria-hidden="true" className="pointer-events-none absolute top-3 right-3 z-20 h-4 w-4 border-t-2 border-r-2 border-accent/60" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 z-20 h-4 w-4 border-b-2 border-l-2 border-accent/60" />
      <span aria-hidden="true" className="pointer-events-none absolute right-3 bottom-3 z-20 h-4 w-4 border-r-2 border-b-2 border-accent/60" />

      {/* Top Formation Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface-soft/70 px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-center gap-1.5">
          {FORMATIONS.map((f) => {
            const active = f.id === formation;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFormation(f.id)}
                className={`relative rounded-full px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.07em] transition-colors ${
                  active ? 'text-accent-ink' : 'text-muted hover:text-ink'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="galaxy-mode-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-accent"
                  />
                )}
                <span className="relative z-10">{f.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={triggerSupernova}
          className="inline-flex items-center gap-1.5 rounded-full border border-star-border bg-star-soft px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-star transition hover:scale-105 active:scale-95"
        >
          <Flame className="h-3.5 w-3.5" />
          <span>Supernova{supernovaCount > 0 ? ` · ${supernovaCount}` : ''}</span>
        </button>
      </div>

      {/* Main Interactive Sandbox Viewport */}
      <div className="grid lg:grid-cols-12">
        <div
          ref={containerRef}
          className="relative min-h-[340px] cursor-grab overflow-hidden bg-bg sm:min-h-[420px] lg:col-span-8 active:cursor-grabbing"
        >
          {/* Subtle HUD Grid */}
          <div aria-hidden="true" className="blueprint-grid pointer-events-none absolute inset-0 opacity-45" />
          <canvas ref={canvasRef} className="relative z-10 block h-full w-full touch-none" />

          {/* Floating HUD Telemetry Badges */}
          <div className="pointer-events-none absolute top-4 left-4 z-20 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-line-strong bg-surface/80 px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.09em] text-accent backdrop-blur-md">
              {meta.telemetry}
            </span>
          </div>
          <div className="pointer-events-none absolute bottom-4 left-4 z-20 rounded-full border border-line bg-surface/80 px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.08em] text-muted backdrop-blur-md">
            Drag to tilt in 3D · Double-click for supernova
          </div>
        </div>

        {/* Right Controls & Astrophysics Notes */}
        <div className="flex flex-col justify-between gap-6 border-t border-line bg-surface p-5 sm:p-6 lg:col-span-4 lg:border-t-0 lg:border-l">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-accent">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{meta.subtitle}</span>
            </p>
            <h3 className="mt-2 font-display text-2xl font-bold text-ink">{meta.label}</h3>
            <p className="mt-2 text-xs leading-[1.75] text-muted sm:text-[13.5px]">{meta.science}</p>

            {/* Physics Controls */}
            <div className="mt-6 space-y-4 border-t border-line pt-5">
              <label className="block">
                <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.08em]">
                  <span className="text-muted">Spin Velocity</span>
                  <span className="text-accent tabular-nums">{spinSpeed.toFixed(1)}×</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="2.6"
                  step="0.1"
                  value={spinSpeed}
                  onChange={(e) => setSpinSpeed(parseFloat(e.target.value))}
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-surface-soft accent-[var(--accent)]"
                />
              </label>

              <label className="block">
                <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.08em]">
                  <span className="text-muted">Viewing Tilt</span>
                  <span className="text-accent tabular-nums">{tiltDeg}°</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="88"
                  step="1"
                  value={tiltDeg}
                  onChange={(e) => setTiltDeg(parseInt(e.target.value, 10))}
                  className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-surface-soft accent-[var(--accent)]"
                />
              </label>

              {formation === 'spiral' && (
                <label className="block">
                  <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.08em]">
                    <span className="text-muted">Spiral Arms</span>
                    <span className="text-star tabular-nums">{armCount} arms</span>
                  </div>
                  <input
                    type="range"
                    min="2"
                    max="6"
                    step="1"
                    value={armCount}
                    onChange={(e) => setArmCount(parseInt(e.target.value, 10))}
                    className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-surface-soft accent-[var(--star)]"
                  />
                </label>
              )}

              {/* Cursor Gravity Mode */}
              <div>
                <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                  Cursor Field
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'attract' as const, label: 'Pull', icon: Magnet },
                    { id: 'repel' as const, label: 'Push', icon: Radio },
                    { id: 'burst' as const, label: 'Burst', icon: Zap },
                  ].map(({ id, label, icon: Icon }) => {
                    const active = interaction === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setInteraction(id)}
                        className={`inline-flex items-center justify-center gap-1 rounded-xl border py-2 font-mono text-[10px] uppercase tracking-[0.06em] transition ${
                          active
                            ? 'border-accent bg-accent-soft text-accent'
                            : 'border-line bg-surface-soft text-muted hover:text-ink'
                        }`}
                      >
                        <Icon className="h-3 w-3" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setSpinSpeed(1.0);
              setTiltDeg(52);
              setArmCount(4);
              setInteraction('attract');
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-line-strong bg-surface-soft px-4 py-2 font-mono text-[10px] uppercase tracking-[0.08em] text-muted transition hover:border-accent hover:text-ink"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset Parameters</span>
          </button>
        </div>
      </div>

      {/* Bottom Formation Quick Strip */}
      <div className="flex items-center justify-between gap-3 border-t border-line bg-surface-soft/45 px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
        <span className="inline-flex items-center gap-1.5">
          <Orbit className="h-3 w-3 text-accent" />
          <span>{PARTICLE_COUNT} live 3D particles</span>
        </span>
        <span>Zero WebGL bloat · Pure Canvas math</span>
      </div>
    </motion.div>
  );
}
