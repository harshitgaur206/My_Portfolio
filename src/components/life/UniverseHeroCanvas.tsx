import { useEffect, useRef } from 'react';

export type HeroCosmosMode = 'galaxy' | 'blackhole' | 'nebula' | 'warp';

interface UniverseHeroCanvasProps {
  mode: HeroCosmosMode;
  onSpark?: () => void;
}

interface BgStar {
  x: number;
  y: number;
  r: number;
  depth: number;
  speed: number;
  phase: number;
  tint: 'ink' | 'accent' | 'star';
}

interface SwirlStar {
  arm: number;
  dist: number; // normalized 0..1
  angleOffset: number;
  spread: number;
  zSpread: number;
  size: number;
  speed: number;
  tint: 'ink' | 'accent' | 'star';
}

interface WarpStar {
  x: number;
  y: number;
  z: number;
  pz: number;
  tint: 'ink' | 'accent' | 'star';
}

interface Shockwave {
  x: number;
  y: number;
  r: number;
  maxR: number;
  life: number;
  maxLife: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  tint: 'ink' | 'accent' | 'star';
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

interface Palette {
  inkRgb: string;
  accentRgb: string;
  starRgb: string;
  bgHex: string;
  isLight: boolean;
}

function readPalette(): Palette {
  const styles = getComputedStyle(document.documentElement);
  const isLight = document.documentElement.getAttribute('data-theme') === 'light';
  return {
    inkRgb: styles.getPropertyValue('--particle-rgb').trim() || (isLight ? '42, 26, 18' : '207, 230, 225'),
    accentRgb: styles.getPropertyValue('--line-rgb').trim() || (isLight ? '138, 106, 85' : '63, 184, 192'),
    starRgb: styles.getPropertyValue('--particle-accent-rgb').trim() || (isLight ? '194, 80, 15' : '232, 134, 74'),
    bgHex: styles.getPropertyValue('--bg').trim() || (isLight ? '#FAF4ED' : '#07191A'),
    isLight,
  };
}

function rgbForTint(pal: Palette, tint: 'ink' | 'accent' | 'star') {
  if (tint === 'accent') return pal.accentRgb;
  if (tint === 'star') return pal.starRgb;
  return pal.inkRgb;
}

export function UniverseHeroCanvas({ mode, onSpark }: UniverseHeroCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const modeRef = useRef<HeroCosmosMode>(mode);
  const onSparkRef = useRef(onSpark);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    onSparkRef.current = onSpark;
  }, [onSpark]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0;
    let h = 0;
    let palette = readPalette();

    const themeObserver = new MutationObserver(() => {
      palette = readPalette();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class'],
    });

    let bgStars: BgStar[] = [];
    let swirlStars: SwirlStar[] = [];
    let warpStars: WarpStar[] = [];
    let shockwaves: Shockwave[] = [];
    let sparks: Spark[] = [];
    let meteors: Meteor[] = [];
    let elapsed = 0;
    let lastNow = performance.now();
    let nextMeteorAt = 1800;

    const pointer = {
      x: 0,
      y: 0,
      nx: 0,
      ny: 0,
      targetNx: 0,
      targetNy: 0,
      active: false,
      down: false,
    };

    const seedScene = () => {
      const bgCount = Math.min(180, Math.max(80, Math.floor((w * h) / 9000)));
      bgStars = Array.from({ length: bgCount }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.6 + Math.random() * 1.75,
        depth: 0.15 + Math.random() * 0.95,
        speed: 0.0011 + Math.random() * 0.003,
        phase: Math.random() * Math.PI * 2,
        tint: i % 7 === 0 ? 'star' : i % 4 === 0 ? 'accent' : 'ink',
      }));

      const swirlCount = w < 640 ? 280 : 460;
      swirlStars = Array.from({ length: swirlCount }, (_, i) => {
        const d = Math.pow(Math.random(), 0.85);
        return {
          arm: i % 4,
          dist: d,
          angleOffset: (Math.random() - 0.5) * (0.28 + d * 0.72),
          spread: (Math.random() - 0.5) * 0.14 * d,
          zSpread: (Math.random() - 0.5) * (0.14 * (1 - d * 0.65)),
          size: 0.7 + (1 - d * 0.55) * (Math.random() * 1.9),
          speed: 0.45 + (1 - d * 0.4) * 0.9,
          tint: i % 5 === 0 ? 'star' : i % 3 === 0 ? 'accent' : 'ink',
        };
      });

      const warpCount = w < 640 ? 150 : 250;
      warpStars = Array.from({ length: warpCount }, (_, i) => {
        const z = 0.08 + Math.random() * 0.92;
        return {
          x: (Math.random() - 0.5) * 2.2,
          y: (Math.random() - 0.5) * 2.2,
          z,
          pz: z,
          tint: i % 6 === 0 ? 'star' : i % 3 === 0 ? 'accent' : 'ink',
        };
      });
    };

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      w = Math.max(300, Math.round(rect.width));
      h = Math.max(360, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!pointer.active) {
        pointer.x = w * 0.65;
        pointer.y = h * 0.5;
      }
      seedScene();
    };

    const spawnSupernova = (x: number, y: number) => {
      shockwaves.push({ x, y, r: 6, maxR: 130 + Math.random() * 70, life: 0, maxLife: 48 });
      const count = 26;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
        const speed = 1.6 + Math.random() * 4.4;
        sparks.push({
          x,
          y,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed,
          size: 1.2 + Math.random() * 2.1,
          life: 0,
          maxLife: 40 + Math.random() * 30,
          tint: i % 3 === 0 ? 'star' : i % 2 === 0 ? 'accent' : 'ink',
        });
      }
      onSparkRef.current?.();
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = parent.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.targetNx = (pointer.x / Math.max(1, w) - 0.5) * 2;
      pointer.targetNy = (pointer.y / Math.max(1, h) - 0.5) * 2;
      pointer.active = true;
    };

    const onPointerDown = (e: PointerEvent) => {
      // Ignore clicks directly on buttons/links/inputs inside the hero
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, a, input, select, textarea')) return;
      const rect = parent.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.down = true;
      spawnSupernova(pointer.x, pointer.y);
    };

    const onPointerUp = () => {
      pointer.down = false;
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.down = false;
      pointer.targetNx = 0;
      pointer.targetNy = 0;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(parent);

    parent.addEventListener('pointermove', onPointerMove, { passive: true });
    parent.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    parent.addEventListener('pointerleave', onPointerLeave);

    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    );
    io.observe(parent);

    let rafId = 0;

    const renderFrame = (now: number) => {
      if (!visible || document.hidden) {
        if (!reduced) rafId = requestAnimationFrame(renderFrame);
        return;
      }

      const dt = Math.min(48, Math.max(4, now - lastNow));
      lastNow = now;
      if (!reduced) elapsed += dt;
      const t = elapsed * 0.001;

      pointer.nx += (pointer.targetNx - pointer.nx) * 0.05;
      pointer.ny += (pointer.targetNy - pointer.ny) * 0.05;

      const curMode = modeRef.current;
      ctx.clearRect(0, 0, w, h);

      // Anchor point sits gracefully right on desktop, centered-lower on mobile
      const cx = (w >= 960 ? w * 0.72 : w * 0.54) + pointer.nx * -18;
      const cy = (w >= 960 ? h * 0.52 : h * 0.62) + pointer.ny * -14;
      const baseR = Math.min(w * (w >= 960 ? 0.30 : 0.44), h * 0.52);

      // Subtle atmospheric nebula wash in background
      const washA = ctx.createRadialGradient(cx, cy, 8, cx, cy, baseR * 1.9);
      washA.addColorStop(0, `rgba(${palette.accentRgb}, ${palette.isLight ? 0.14 : 0.18})`);
      washA.addColorStop(0.45, `rgba(${palette.starRgb}, ${palette.isLight ? 0.06 : 0.09})`);
      washA.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = washA;
      ctx.fillRect(0, 0, w, h);

      // 1. Background parallax starfield
      for (const s of bgStars) {
        let px = (s.x - pointer.nx * 24 * s.depth + w * 2) % w;
        let py = (s.y - pointer.ny * 18 * s.depth + h * 2) % h;

        // Gentle gravitational bend when holding pointer down
        if (pointer.down) {
          const dx = pointer.x - px;
          const dy = pointer.y - py;
          const d = Math.hypot(dx, dy);
          if (d < 220 && d > 8) {
            const pull = (1 - d / 220) * 18 * s.depth;
            px += (dx / d) * pull;
            py += (dy / d) * pull;
          }
        }

        const tw = 0.32 + 0.68 * (0.5 + 0.5 * Math.sin(elapsed * s.speed + s.phase));
        const rgb = rgbForTint(palette, s.tint);
        const alpha = (palette.isLight ? 0.34 : 0.65) * tw;
        ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fill();

        if (s.tint === 'star' && s.r > 1.75 && tw > 0.78) {
          ctx.strokeStyle = `rgba(${rgb}, ${(alpha * 0.55).toFixed(3)})`;
          ctx.lineWidth = 0.75;
          ctx.beginPath();
          ctx.moveTo(px - 5, py);
          ctx.lineTo(px + 5, py);
          ctx.moveTo(px, py - 5);
          ctx.lineTo(px, py + 5);
          ctx.stroke();
        }
      }

      // 2. Hero centerpiece formation based on mode
      if (curMode === 'galaxy') {
        // Core bulge glow
        const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, baseR * 0.42);
        coreGrad.addColorStop(0, `rgba(${palette.inkRgb}, ${palette.isLight ? 0.35 : 0.75})`);
        coreGrad.addColorStop(0.28, `rgba(${palette.starRgb}, ${palette.isLight ? 0.25 : 0.48})`);
        coreGrad.addColorStop(0.7, `rgba(${palette.accentRgb}, ${palette.isLight ? 0.08 : 0.14})`);
        coreGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = coreGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, baseR * 0.42, 0, Math.PI * 2);
        ctx.fill();

        const tiltX = 0.96 + pointer.ny * 0.14;
        const spinBase = t * 0.24;

        for (let i = 0; i < swirlStars.length; i++) {
          const st = swirlStars[i];
          const armAngle = (st.arm / 4) * Math.PI * 2;
          const spiralTwist = st.dist * 4.4;
          const angle = armAngle + spiralTwist + st.angleOffset + spinBase * (1.25 - st.dist * 0.55);
          const r = (st.dist + st.spread) * baseR;

          const x3 = Math.cos(angle) * r;
          const y3 = Math.sin(angle) * r * Math.cos(tiltX) + st.zSpread * baseR;
          const z3 = Math.sin(angle) * r * Math.sin(tiltX);

          // Rotate slightly diagonally for cinematic composition
          const rotZ = -0.32;
          const sx = cx + x3 * Math.cos(rotZ) - y3 * Math.sin(rotZ);
          const sy = cy + x3 * Math.sin(rotZ) + y3 * Math.cos(rotZ);

          const depthScale = 0.78 + (z3 / Math.max(1, baseR)) * 0.25;
          const alpha =
            (palette.isLight ? 0.55 : 0.85) *
            (0.22 + (1 - st.dist * 0.68) * 0.78) *
            Math.max(0.35, depthScale);

          ctx.fillStyle = `rgba(${rgbForTint(palette, st.tint)}, ${Math.min(0.95, alpha).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, Math.max(0.7, st.size * depthScale), 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (curMode === 'blackhole') {
        const horizonR = baseR * 0.22;

        // Upper & lower bent gravitational lensing photon halo
        const drawLensingRing = (sign: number) => {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(-0.22);
          const grad = ctx.createLinearGradient(-horizonR * 2.2, 0, horizonR * 2.2, 0);
          grad.addColorStop(0, `rgba(${palette.starRgb}, ${palette.isLight ? 0.55 : 0.9})`);
          grad.addColorStop(0.5, `rgba(${palette.accentRgb}, ${palette.isLight ? 0.45 : 0.75})`);
          grad.addColorStop(1, `rgba(${palette.accentRgb}, ${palette.isLight ? 0.14 : 0.22})`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 4.2;
          ctx.beginPath();
          ctx.ellipse(0, sign * horizonR * 0.08, horizonR * 1.16, horizonR * 1.18, 0, sign > 0 ? 0 : Math.PI, sign > 0 ? Math.PI : Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        };
        drawLensingRing(-1);

        // Swirling Doppler-beamed accretion disk
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-0.22);
        for (let i = 0; i < swirlStars.length; i++) {
          const st = swirlStars[i];
          const ringR = horizonR * (1.28 + st.dist * 1.9);
          const angle = t * (1.5 / (0.45 + st.dist)) * (0.7 + st.speed * 0.3) + st.arm * 1.57 + st.angleOffset * 2.5;
          const x = Math.cos(angle) * ringR;
          const y = Math.sin(angle) * ringR * 0.24 + st.zSpread * horizonR * 0.25;
          // Doppler beaming: approaching left side glows brighter
          const doppler = 0.45 + 0.55 * (-x / Math.max(1, ringR) * 0.5 + 0.5);
          const front = Math.sin(angle) > 0;
          if (!front && Math.hypot(x, y) < horizonR * 0.98) continue;
          const alpha = (palette.isLight ? 0.52 : 0.85) * doppler * (1 - st.dist * 0.45);
          const rgb = x < 0 ? palette.starRgb : palette.accentRgb;
          ctx.fillStyle = `rgba(${rgb}, ${Math.max(0.1, alpha).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, st.size * (front ? 1.1 : 0.85), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Dark event horizon shadow
        const holeGrad = ctx.createRadialGradient(cx, cy, horizonR * 0.72, cx, cy, horizonR * 1.12);
        holeGrad.addColorStop(0, palette.isLight ? '#1D120C' : '#020205');
        holeGrad.addColorStop(0.82, palette.isLight ? '#1D120C' : '#020205');
        holeGrad.addColorStop(1, `rgba(${palette.accentRgb}, 0)`);
        ctx.fillStyle = holeGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, horizonR * 1.12, 0, Math.PI * 2);
        ctx.fill();

        // Crisp photon ring rim
        ctx.strokeStyle = `rgba(${palette.inkRgb}, ${palette.isLight ? 0.5 : 0.72})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(cx, cy, horizonR * 0.98, 0, Math.PI * 2);
        ctx.stroke();

        drawLensingRing(1);
      } else if (curMode === 'nebula') {
        // Multi-layered breathing cosmic clouds + sparkling cluster core
        const clouds = [
          { dx: -0.22, dy: -0.1, r: 0.72, rgb: palette.accentRgb, phase: 0 },
          { dx: 0.24, dy: 0.14, r: 0.65, rgb: palette.starRgb, phase: 1.8 },
          { dx: 0.05, dy: -0.2, r: 0.52, rgb: palette.accentRgb, phase: 3.1 },
          { dx: -0.05, dy: 0.18, r: 0.56, rgb: palette.starRgb, phase: 4.5 },
        ];
        for (const c of clouds) {
          const ox = cx + c.dx * baseR + Math.sin(t * 0.45 + c.phase) * 22;
          const oy = cy + c.dy * baseR + Math.cos(t * 0.38 + c.phase) * 16;
          const rr = c.r * baseR * (0.9 + 0.12 * Math.sin(t * 0.6 + c.phase));
          const g = ctx.createRadialGradient(ox, oy, 4, ox, oy, rr);
          g.addColorStop(0, `rgba(${c.rgb}, ${palette.isLight ? 0.22 : 0.26})`);
          g.addColorStop(0.55, `rgba(${c.rgb}, ${palette.isLight ? 0.07 : 0.09})`);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(ox, oy, rr, 0, Math.PI * 2);
          ctx.fill();
        }
        for (let i = 0; i < swirlStars.length; i++) {
          const st = swirlStars[i];
          const a = st.arm * 1.57 + st.angleOffset * 5 + Math.sin(t * 0.25 + i) * 0.28;
          const rr = (0.12 + st.dist * 0.92) * baseR;
          const x = cx + Math.cos(a) * rr * 1.15 + Math.cos(t * 0.3 + i * 0.1) * 8;
          const y = cy + Math.sin(a) * rr * 0.72 + Math.sin(t * 0.3 + i * 0.1) * 6;
          const twinkle = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2 + i));
          ctx.fillStyle = `rgba(${rgbForTint(palette, st.tint)}, ${(twinkle * (palette.isLight ? 0.55 : 0.85)).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, st.size * 1.05, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (curMode === 'warp') {
        const speed = reduced ? 0 : pointer.down ? 0.032 : 0.015;
        const vCx = w * 0.5 + pointer.nx * 90;
        const vCy = h * 0.5 + pointer.ny * 60;
        for (const ws of warpStars) {
          ws.pz = ws.z;
          ws.z -= speed;
          if (ws.z <= 0.03) {
            ws.x = (Math.random() - 0.5) * 2.2;
            ws.y = (Math.random() - 0.5) * 2.2;
            ws.z = 0.98;
            ws.pz = 0.98;
          }
          const sx = vCx + (ws.x / ws.z) * (w * 0.45);
          const sy = vCy + (ws.y / ws.z) * (h * 0.45);
          const px = vCx + (ws.x / ws.pz) * (w * 0.45);
          const py = vCy + (ws.y / ws.pz) * (h * 0.45);
          const alpha = (1 - ws.z) * (palette.isLight ? 0.65 : 0.92);
          const rgb = rgbForTint(palette, ws.tint);

          ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 0.8 + (1 - ws.z) * 2.1;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(sx, sy);
          ctx.stroke();
        }
      }

      // 3. Periodic shooting stars
      if (!reduced && elapsed >= nextMeteorAt) {
        const angle = 0.38 + Math.random() * 0.34;
        const spd = 7 + Math.random() * 4.5;
        meteors.push({
          x: Math.random() * w * 0.7,
          y: Math.random() * h * 0.35,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          len: 85 + Math.random() * 65,
          life: 0,
          maxLife: 42 + Math.random() * 20,
        });
        nextMeteorAt = elapsed + 2600 + Math.random() * 3200;
      }

      const aliveMeteors: Meteor[] = [];
      for (const m of meteors) {
        m.x += m.vx;
        m.y += m.vy;
        m.life += 1;
        const p = m.life / m.maxLife;
        if (p < 1) {
          const alpha = p < 0.2 ? p / 0.2 : 1 - (p - 0.2) / 0.8;
          const mag = Math.hypot(m.vx, m.vy);
          const tx = m.x - (m.vx / mag) * m.len;
          const ty = m.y - (m.vy / mag) * m.len;
          const g = ctx.createLinearGradient(m.x, m.y, tx, ty);
          g.addColorStop(0, `rgba(${palette.starRgb}, ${(alpha * 0.9).toFixed(3)})`);
          g.addColorStop(0.4, `rgba(${palette.accentRgb}, ${(alpha * 0.4).toFixed(3)})`);
          g.addColorStop(1, `rgba(${palette.accentRgb}, 0)`);
          ctx.strokeStyle = g;
          ctx.lineWidth = 1.8;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(tx, ty);
          ctx.stroke();
          aliveMeteors.push(m);
        }
      }
      meteors = aliveMeteors;

      // 4. Gravity well halo when holding pointer down
      if (pointer.down) {
        const gWell = ctx.createRadialGradient(pointer.x, pointer.y, 4, pointer.x, pointer.y, 90);
        gWell.addColorStop(0, `rgba(${palette.starRgb}, 0.38)`);
        gWell.addColorStop(0.5, `rgba(${palette.accentRgb}, 0.12)`);
        gWell.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gWell;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 90, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Click supernova shockwaves & sparkles
      const nextWaves: Shockwave[] = [];
      for (const sw of shockwaves) {
        sw.life += 1;
        const p = sw.life / sw.maxLife;
        if (p < 1) {
          const ease = 1 - Math.pow(1 - p, 3);
          const rr = 6 + ease * sw.maxR;
          ctx.strokeStyle = `rgba(${palette.accentRgb}, ${((1 - p) * 0.72).toFixed(3)})`;
          ctx.lineWidth = 2.4 * (1 - p) + 0.5;
          ctx.beginPath();
          ctx.arc(sw.x, sw.y, rr, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = `rgba(${palette.starRgb}, ${((1 - p) * 0.4).toFixed(3)})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(sw.x, sw.y, rr * 0.65, 0, Math.PI * 2);
          ctx.stroke();
          nextWaves.push(sw);
        }
      }
      shockwaves = nextWaves;

      const nextSparks: Spark[] = [];
      for (const sp of sparks) {
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vx *= 0.96;
        sp.vy *= 0.96;
        sp.life += 1;
        const p = sp.life / sp.maxLife;
        if (p < 1) {
          ctx.fillStyle = `rgba(${rgbForTint(palette, sp.tint)}, ${(1 - p).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.size * (1 - p * 0.45), 0, Math.PI * 2);
          ctx.fill();
          nextSparks.push(sp);
        }
      }
      sparks = nextSparks;

      if (!reduced) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      themeObserver.disconnect();
      parent.removeEventListener('pointermove', onPointerMove);
      parent.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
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
