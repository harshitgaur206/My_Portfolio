import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp, Award, BookOpen, Mountain, Pause, Play, RotateCcw, Trophy, Volume2, VolumeX, X } from 'lucide-react';

type GamePhase = 'playing' | 'gameover';

interface Obstacle {
  id: number;
  kind: 'rock' | 'cairn' | 'barricade' | 'snowdrift';
  x: number;
  w: number;
  h: number;
  passed?: boolean;
  phase: number;
}

interface Pickup {
  id: number;
  x: number;
  y: number;
  kind: 'chai' | 'star';
  collected?: boolean;
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

interface DustPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  kind: 'dust' | 'spark' | 'smoke';
}

interface SlopeStone {
  x: number;
  y: number; // screen y on background hillside
  vx: number;
  vy: number;
  r: number;
  rot: number;
  rotV: number;
  alpha: number;
}

interface RollingBoulder {
  id: number;
  x: number;
  y: number; // height above local road surface
  vx: number; // leftward speed relative to ground/screen
  vy: number;
  r: number;
  rot: number;
  rotV: number;
  passed?: boolean;
  verts: { ang: number; scale: number }[];
}

/** Gentle Himalayan highway hill profile (rolling crests & dips). */
function getRoadOffset(screenX: number, scrollDist: number): number {
  const wx = screenX + scrollDist;
  return Math.sin(wx * 0.0029) * 14 + Math.sin(wx * 0.0063 + 1.4) * 6.5;
}

function getRoadY(screenX: number, scrollDist: number, baseRoadY: number): number {
  return baseRoadY + getRoadOffset(screenX, scrollDist);
}

function getRoadSlope(screenX: number, scrollDist: number): number {
  const d = 10;
  return Math.atan2(
    getRoadOffset(screenX + d, scrollDist) - getRoadOffset(screenX - d, scrollDist),
    d * 2
  );
}

// Authentic Ladakhi / Tibetan Lung Ta 5-element prayer flag palette & mantra syllables
// Order matching reference photo: Blue (OM), White (MA), Red (NI), Green (PADME), Yellow (HUM)
interface FlagSpec {
  bg: string;
  ink: string;
  border: string;
  label: string;
  symbol: string;
}

const FLAG_SPECS: readonly FlagSpec[] = [
  { bg: '#1D3A7A', ink: '#D8E3F8', border: '#9DB5E3', label: 'OM', symbol: 'ॐ' },
  { bg: '#F8FAFC', ink: '#16A34A', border: '#4ADE80', label: 'MA', symbol: 'म' },
  { bg: '#C82D2A', ink: '#FCD34D', border: '#F59E0B', label: 'NI', symbol: 'णि' },
  { bg: '#1B6B3A', ink: '#D9C26A', border: '#B8A04A', label: 'PADME', symbol: 'पद्मे' },
  { bg: '#F4BE0B', ink: '#475569', border: '#94A3B8', label: 'HUM', symbol: 'हूँ' },
];

const MILESTONES = [
  { km: 0, label: 'LEH · 3,500 m', alt: 3500 },
  { km: 0.4, label: 'MAGNETIC HILL · 4,267 m', alt: 4267 },
  { km: 1.0, label: 'SOUTH PULLU · 4,700 m', alt: 4700 },
  { km: 1.7, label: 'KHARDUNG LA · 5,359 m', alt: 5359 },
  { km: 2.5, label: 'CHANG LA · 5,360 m', alt: 5360 },
  { km: 3.4, label: 'PANGONG TSO · 4,225 m', alt: 4225 },
  { km: 4.5, label: 'HANLE DARK SKY · 4,500 m', alt: 4500 },
];

const PASS_SIGNS = [
  'LEH · 3,500m',
  'MAGNETIC HILL',
  'SOUTH PULLU',
  'KHARDUNG LA · 5,359m',
  'NUBRA VALLEY',
  'PANGONG TSO',
  'HANLE DARK SKY',
];

function buildFlagSprites(): HTMLCanvasElement[] {
  return FLAG_SPECS.map((spec) => {
    const fw = 64;
    const fh = 76;
    const c = document.createElement('canvas');
    c.width = fw;
    c.height = fh;
    const g = c.getContext('2d');
    if (!g) return c;

    g.fillStyle = spec.bg;
    g.fillRect(0, 0, fw, fh);

    // Delicate woven cotton texture
    g.fillStyle = 'rgba(255,255,255,0.045)';
    for (let y = 0; y < fh; y += 3) g.fillRect(0, y, fw, 1);

    // Double ornamental border frame + corner frets
    g.strokeStyle = spec.border;
    g.lineWidth = 2;
    g.strokeRect(5, 5, fw - 10, fh - 10);
    g.lineWidth = 1;
    g.strokeRect(8.5, 8.5, fw - 17, fh - 17);

    g.fillStyle = spec.border;
    for (const [cx, cy] of [
      [5, 5],
      [fw - 5, 5],
      [5, fh - 5],
      [fw - 5, fh - 5],
    ]) {
      g.fillRect(cx - 2, cy - 2, 4, 4);
    }

    g.fillStyle = spec.ink;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font =
      spec.label === 'PADME'
        ? '700 18px "Noto Sans Devanagari", serif'
        : '700 24px "Noto Sans Devanagari", serif';
    g.fillText(spec.symbol, fw / 2, fh * 0.44);

    g.strokeStyle = spec.ink;
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(fw / 2, 16, 2.4, 0, Math.PI * 2);
    g.stroke();

    g.font = '700 9.5px "JetBrains Mono", monospace';
    g.fillText(spec.label, fw / 2, fh - 15);

    return c;
  });
}

let sharedAudioCtx: AudioContext | null = null;

function playBeep(enabled: boolean, freq: number, dur = 0.09, type: OscillatorType = 'triangle') {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
      sharedAudioCtx = new AudioCtx();
    }
    const ctx = sharedAudioCtx;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.055, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch {
    // ignore autoplay blocks
  }
}

function drawPrayerFlagString(
  ctx: CanvasRenderingContext2D,
  sprites: HTMLCanvasElement[],
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  flagCount: number,
  flagW: number,
  flagH: number,
  sag: number,
  time: number,
  phaseOffset: number,
  isLight: boolean,
  alphaScale = 1
) {
  const windLift = Math.sin(time * 2.15 + phaseOffset) * 3.8;
  const ropePoint = (t: number) => ({
    x: x1 + (x2 - x1) * t,
    y: y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * (sag + windLift),
  });

  ctx.strokeStyle = isLight ? 'rgba(62, 39, 26, 0.48)' : 'rgba(207, 230, 225, 0.44)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i <= 28; i++) {
    const p = ropePoint(i / 28);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
  ctx.stroke();

  for (let i = 0; i < flagCount; i++) {
    const t = (i + 0.5) / flagCount;
    const p = ropePoint(t);
    const pPrev = ropePoint(Math.max(0, t - 0.02));
    const pNext = ropePoint(Math.min(1, t + 0.02));
    const ropeSlope = Math.atan2(pNext.y - pPrev.y, pNext.x - pPrev.x);
    const flutter = Math.sin(time * 4.8 + i * 0.78 + phaseOffset) * 0.14;
    const shearY = Math.cos(time * 5.6 + i * 0.9 + phaseOffset) * 0.08;

    const sprite = sprites[i % sprites.length];
    ctx.save();
    ctx.globalAlpha = (isLight ? 0.94 : 0.84) * alphaScale;
    ctx.translate(p.x, p.y);
    ctx.rotate(ropeSlope + flutter);
    ctx.transform(1, shearY, Math.sin(time * 3.9 + i) * 0.08, 1, 0, 0);
    ctx.drawImage(sprite, -flagW / 2, 0, flagW, flagH);
    ctx.restore();
  }
}

/** Faceted 3D-shaded mountain range giving dramatic sunlit vs shadow faces like real Ladakh ridges. */
function drawFacetedMountains(
  ctx: CanvasRenderingContext2D,
  w: number,
  baseY: number,
  scrollDist: number,
  parallax: number,
  span: number,
  peaks: number[],
  litColor: string,
  shadowColor: string,
  snowColor?: string
) {
  const shift = (scrollDist * parallax) % (span * peaks.length);
  const startIdx = Math.floor(shift / span) - 2;
  const endIdx = startIdx + Math.ceil(w / span) + 5;

  for (let i = startIdx; i < endIdx; i++) {
    const pIdx = ((i % peaks.length) + peaks.length) % peaks.length;
    const nextIdx = (pIdx + 1) % peaks.length;
    const hPeak = peaks[pIdx];
    const hSaddle = Math.min(hPeak, peaks[nextIdx]) * 0.56 + 18;
    const px = i * span - shift;
    const peakX = px + span * 0.42;
    const rightX = px + span;

    // Sunlit left face
    ctx.fillStyle = litColor;
    ctx.beginPath();
    ctx.moveTo(px - span * 0.2, baseY + 4);
    ctx.lineTo(peakX, baseY - hPeak);
    ctx.lineTo(peakX + span * 0.08, baseY + 4);
    ctx.closePath();
    ctx.fill();

    // Shaded right face + saddle bridge
    ctx.fillStyle = shadowColor;
    ctx.beginPath();
    ctx.moveTo(peakX, baseY - hPeak);
    ctx.lineTo(rightX + span * 0.14, baseY - hSaddle);
    ctx.lineTo(rightX + span * 0.25, baseY + 4);
    ctx.lineTo(peakX - 4, baseY + 4);
    ctx.closePath();
    ctx.fill();

    // Delicate crisp snow crest cap on high peaks
    if (snowColor && hPeak > 118) {
      ctx.fillStyle = snowColor;
      ctx.beginPath();
      ctx.moveTo(peakX, baseY - hPeak);
      ctx.lineTo(peakX - 28, baseY - hPeak + 34);
      ctx.lineTo(peakX - 8, baseY - hPeak + 24);
      ctx.lineTo(peakX + 2, baseY - hPeak + 32);
      ctx.lineTo(peakX + 24, baseY - hPeak + 28);
      ctx.closePath();
      ctx.fill();
    }
  }
}

/** Tiny iconic Ladakhi whitewashed stupa / chorten silhouetted on the ridge. */
function drawChorten(ctx: CanvasRenderingContext2D, x: number, y: number, isLight: boolean) {
  ctx.save();
  ctx.translate(x, y);
  const body = isLight ? '#F7F2E8' : '#CFE6E1';
  const accent = isLight ? '#C82D2A' : '#E8864A';
  ctx.fillStyle = body;
  ctx.fillRect(-10, -8, 20, 8); // tiered base
  ctx.fillRect(-7, -14, 14, 6);
  ctx.beginPath();
  ctx.arc(0, -19, 6.5, 0, Math.PI * 2); // rounded bumpa dome
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.fillRect(-10, -10, 20, 2); // red monastery stripe
  ctx.fillStyle = '#EAB308';
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(-3, -24);
  ctx.lineTo(3, -24);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function LadakhBikeGame() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [phase, setPhase] = useState<GamePhase>('playing');
  const [autopilot, setAutopilot] = useState(true);
  const [paused, setPaused] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [score, setScore] = useState(0);
  const [distanceKm, setDistanceKm] = useState(0);
  const [altitude, setAltitude] = useState(3500);
  const [milestoneBanner, setMilestoneBanner] = useState<string>('LEH · 3,500 m');
  const [soundOn, setSoundOn] = useState(false);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      return parseInt(localStorage.getItem('hg-ladakh-best') || '0', 10) || 0;
    } catch {
      return 0;
    }
  });

  const phaseRef = useRef<GamePhase>('playing');
  const autoRef = useRef(true);
  const pausedRef = useRef(false);
  const hoverRef = useRef(false);
  const soundRef = useRef(false);
  const actionRef = useRef<{
    jumpDown: () => void;
    jumpUp: () => void;
    start: () => void;
    resumeAuto: () => void;
  }>({
    jumpDown: () => {},
    jumpUp: () => {},
    start: () => {},
    resumeAuto: () => {},
  });

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    autoRef.current = autopilot;
  }, [autopilot]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    soundRef.current = soundOn;
  }, [soundOn]);

  useEffect(() => {
    if (!autopilot && score > bestScore) {
      setBestScore(score);
      try {
        localStorage.setItem('hg-ladakh-best', String(score));
      } catch {
        // ignore storage errors
      }
    }
  }, [score, bestScore, autopilot]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const flagSprites = buildFlagSprites();

    let isLight = document.documentElement.getAttribute('data-theme') === 'light';
    const themeObs = new MutationObserver(() => {
      isLight = document.documentElement.getAttribute('data-theme') === 'light';
    });
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });

    let w = 900;
    let h = 460;
    let dpr = 1;
    let t = 0;
    let lastNow = performance.now();

    const bike = {
      x: 150,
      y: 0,
      vy: 0,
      jumpsUsed: 0,
      wheelAngle: 0,
      tilt: 0,
      coyote: 0,
      buffer: 0, // jump input buffer (super responsive!)
      holdTimer: 0,
      holding: false,
      susp: 0, // suspension squash on landing
      suspV: 0,
      prevGrounded: true,
    };

    let speed = 290;
    let scrollDist = 0;
    let curScore = 0;
    let nextObsIn = 1.6;
    let nextPickupIn = 0.9;
    let nextBoulderIn = 4.8;
    let nextSlopeStoneIn = 0.55;
    let lastMilestoneIdx = 0;
    let lastHudSync = 0;
    let lastHudScore = -1;
    let lastHudDist = -1;
    let lastHudAlt = -1;
    let nextId = 1;
    let shake = 0;

    let obstacles: Obstacle[] = [];
    let boulders: RollingBoulder[] = [];
    let slopeStones: SlopeStone[] = [];
    let pickups: Pickup[] = [];
    let particles: DustPuff[] = [];
    let popups: FloatingText[] = [];

    const stars = Array.from({ length: 56 }, (_, i) => ({
      x: ((i * 157 + 19) % 1000) / 1000,
      y: ((i * 73 + 11) % 380) / 1000,
      r: 0.65 + (i % 3) * 0.55,
      ph: i * 0.8,
    }));

    const clouds = Array.from({ length: 5 }, (_, i) => ({
      x: i * 260 + 40,
      y: 62 + (i % 3) * 28,
      w: 110 + (i % 3) * 42,
      h: 24 + (i % 2) * 10,
      spd: 14 + (i % 3) * 6,
    }));

    const pebbles = Array.from({ length: 34 }, (_, i) => ({
      offset: (i * 47) % 1200,
      yOff: 4 + (i % 6) * 11,
      w: 2 + (i % 4) * 1.5,
      alpha: 0.08 + (i % 3) * 0.06,
    }));

    const resetRun = (autoMode = false) => {
      bike.y = 0;
      bike.vy = 0;
      bike.jumpsUsed = 0;
      bike.tilt = 0;
      bike.coyote = 0;
      bike.holdTimer = 0;
      bike.susp = 0;
      bike.suspV = 0;
      bike.buffer = 0;
      bike.holding = false;
      bike.prevGrounded = true;
      speed = autoMode ? 290 : 285;
      scrollDist = 0;
      curScore = 0;
      nextObsIn = 1.55;
      nextPickupIn = 0.85;
      nextBoulderIn = 4.8;
      nextSlopeStoneIn = 0.55;
      lastMilestoneIdx = 0;
      lastHudSync = 0;
      lastHudScore = 0;
      lastHudDist = 0;
      lastHudAlt = 3500;
      shake = 0;
      obstacles = [];
      boulders = [];
      slopeStones = [];
      pickups = [];
      particles = [];
      popups = [];
      setScore(0);
      setDistanceKm(0);
      setAltitude(3500);
      setMilestoneBanner(MILESTONES[0].label);
      setPhase('playing');
      phaseRef.current = 'playing';
      setAutopilot(autoMode);
      autoRef.current = autoMode;
      if (!autoMode) playBeep(soundRef.current, 320, 0.14, 'triangle');
    };

    const executeJump = (fromAuto = false) => {
      if (bike.y <= 5 || bike.coyote > 0 || bike.jumpsUsed < 2) {
        const isDouble = bike.y > 10 && bike.jumpsUsed >= 1;
        bike.vy = isDouble ? 545 : 615;
        bike.jumpsUsed = isDouble ? 2 : 1;
        bike.coyote = 0;
        bike.buffer = 0;
        bike.holdTimer = 0.16;
        bike.suspV = -90; // subtle chassis lift on launch
        if (!fromAuto) playBeep(soundRef.current, isDouble ? 540 : 390, 0.09, 'triangle');
        for (let i = 0; i < 9; i++) {
          particles.push({
            x: bike.x - 14 + (Math.random() - 0.5) * 28,
            y: 1,
            vx: -70 - Math.random() * 110,
            vy: 28 + Math.random() * 80,
            r: 2.8 + Math.random() * 3.8,
            life: 0,
            maxLife: 0.45 + Math.random() * 0.25,
            kind: 'dust',
          });
        }
        return true;
      }
      return false;
    };

    const handleJumpDown = (fromAuto = false) => {
      if (!fromAuto && autoRef.current) {
        setAutopilot(false);
        autoRef.current = false;
      }
      if (phaseRef.current === 'gameover') {
        resetRun();
        return;
      }
      bike.holding = true;
      if (!executeJump(fromAuto)) {
        bike.buffer = 0.12; // buffer jump right before touchdown!
      }
    };

    const handleJumpUp = () => {
      bike.holding = false;
      bike.holdTimer = 0;
    };

    const resumeAutoplay = () => {
      hoverRef.current = false;
      handleJumpUp();
      if (phaseRef.current === 'gameover') {
        resetRun(true);
        return;
      }
      if (!autoRef.current) {
        setAutopilot(true);
        autoRef.current = true;
      }
    };

    actionRef.current = {
      jumpDown: () => handleJumpDown(false),
      jumpUp: handleJumpUp,
      start: () => resetRun(false),
      resumeAuto: resumeAutoplay,
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      w = Math.max(320, Math.round(rect.width));
      h = Math.max(360, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bike.x = Math.min(185, Math.max(82, w * 0.19));
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
      const activeEl = document.activeElement;
      const focusedInsideGame =
        activeEl === wrap || activeEl === canvas || (activeEl ? wrap.contains(activeEl) : false);
      const activeOnGame = hoverRef.current || !autoRef.current || focusedInsideGame;

      if (e.code === 'KeyP' && activeOnGame && phaseRef.current === 'playing') {
        e.preventDefault();
        setPaused((prev) => !prev);
        return;
      }

      const isJumpKey = e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW';
      if (!isJumpKey || !activeOnGame || pausedRef.current) return;

      // Always prevent default page scroll — including on key-repeat while holding Space!
      e.preventDefault();
      e.stopPropagation();
      if (e.repeat) return;
      handleJumpDown(false);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        handleJumpUp();
      }
    };

    const onWindowBlur = () => {
      resumeAutoplay();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onWindowBlur);

    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        const nowVisible = entries[0]?.isIntersecting ?? true;
        visible = nowVisible;
        if (!nowVisible) {
          resumeAutoplay();
          if (document.activeElement === wrap) wrap.blur();
        }
      },
      { threshold: 0.05 }
    );
    io.observe(wrap);

    let rafId = 0;

    const render = (now: number) => {
      if (!visible || document.hidden) {
        lastNow = now;
        rafId = requestAnimationFrame(render);
        return;
      }

      const dt = Math.min(0.05, Math.max(0.004, (now - lastNow) / 1000));
      lastNow = now;
      const isPaused = pausedRef.current;
      if (!isPaused) t += dt;

      const playing = phaseRef.current === 'playing' && !isPaused;
      const isNarrow = w < 640;
      const roadY = isNarrow ? h - 72 : h - 54;

      // Drifting clouds
      if (!isPaused) {
        for (const cl of clouds) {
          cl.x -= cl.spd * dt;
          if (cl.x + cl.w < -40) cl.x = w + 60;
        }
      }

      if (playing) {
        if (autoRef.current) {
          speed += (290 - speed) * Math.min(1, dt * 4);
        } else {
          speed = Math.min(480, speed + dt * 5.2);
        }
        scrollDist += speed * dt;
        if (!autoRef.current) curScore += dt * (speed / 34);
        bike.wheelAngle += (speed * dt) / 13.5;

        // Coyote time & jump buffer
        const grounded = bike.y <= 0 && bike.vy <= 0;
        if (grounded) {
          bike.coyote = 0.095;
          if (!bike.prevGrounded) {
            // Crisp suspension squash on landing + subtle dust splash!
            bike.suspV += Math.min(260, Math.abs(bike.vy) * 0.45 + 140);
            shake = Math.max(shake, 2.2);
            for (let i = 0; i < 6; i++) {
              particles.push({
                x: bike.x + (Math.random() - 0.5) * 44,
                y: 0,
                vx: -speed * 0.25 + (Math.random() - 0.5) * 90,
                vy: 18 + Math.random() * 55,
                r: 2.5 + Math.random() * 3,
                life: 0,
                maxLife: 0.35 + Math.random() * 0.2,
                kind: 'dust',
              });
            }
            if (bike.buffer > 0) executeJump(false);
          }
        } else {
          bike.coyote = Math.max(0, bike.coyote - dt);
        }
        bike.prevGrounded = grounded;
        if (bike.buffer > 0) bike.buffer = Math.max(0, bike.buffer - dt);

        // Variable jump gravity (holding jump extends apex slightly for silky arcade feel!)
        let grav = 1520;
        if (bike.holding && bike.holdTimer > 0 && bike.vy > 0) {
          grav = 820;
          bike.holdTimer = Math.max(0, bike.holdTimer - dt);
        }
        bike.vy -= grav * dt;
        bike.y += bike.vy * dt;
        if (bike.y < 0) {
          bike.y = 0;
          bike.vy = 0;
          bike.jumpsUsed = 0;
        }

        // Harmonic suspension spring physics
        bike.suspV += -bike.susp * 210 * dt;
        bike.suspV *= Math.pow(0.08, dt);
        bike.susp += bike.suspV * dt;
        bike.susp = Math.max(-5, Math.min(7, bike.susp));

        // Dynamic forward lean on launch / tilt back on descent, matching road slope when grounded
        const roadSlope = getRoadSlope(bike.x, scrollDist);
        const baseCruiseTilt = roadSlope + Math.sin(t * 9) * 0.007;
        const targetTilt = bike.y > 4 ? Math.max(-0.34, Math.min(0.26, -bike.vy / 2000)) : baseCruiseTilt;
        bike.tilt += (targetTilt - bike.tilt) * 0.22;

        // Exhaust smoke puffs
        if (Math.random() < 0.5) {
          particles.push({
            x: bike.x - 36,
            y: bike.y + 15,
            vx: -speed * 0.32 - Math.random() * 45,
            vy: 14 + Math.random() * 26,
            r: 2.6 + Math.random() * 2.8,
            life: 0,
            maxLife: 0.44,
            kind: 'smoke',
          });
        }

        // Spawn varied Himalayan obstacles
        nextObsIn -= dt;
        if (nextObsIn <= 0) {
          const roll = Math.random();
          let obs: Obstacle;
          if (roll < 0.3) {
            obs = { id: nextId++, kind: 'rock', x: w + 80, w: 38, h: 30, phase: Math.random() * 6 };
          } else if (roll < 0.56) {
            obs = { id: nextId++, kind: 'cairn', x: w + 80, w: 30, h: 44, phase: Math.random() * 6 };
          } else if (roll < 0.78) {
            obs = { id: nextId++, kind: 'barricade', x: w + 80, w: 36, h: 36, phase: Math.random() * 6 };
          } else {
            obs = { id: nextId++, kind: 'snowdrift', x: w + 80, w: 48, h: 32, phase: Math.random() * 6 };
          }
          obstacles.push(obs);
          const paceScale = 285 / speed;
          nextObsIn = Math.max(1.35, (1.75 + Math.random() * 1.05) * paceScale);
        }

        // Spawn collectibles (Chai Cups & Stars)
        nextPickupIn -= dt;
        if (nextPickupIn <= 0) {
          pickups.push({
            id: nextId++,
            x: w + 60,
            y: Math.random() < 0.58 ? 92 + Math.random() * 44 : 44,
            kind: Math.random() < 0.48 ? 'chai' : 'star',
          });
          nextPickupIn = 1.55 + Math.random() * 1.35;
        }

        // Spawn ambient scree stones tumbling down the golden Ladakh mountain slope
        nextSlopeStoneIn -= dt;
        if (nextSlopeStoneIn <= 0 && slopeStones.length < 10) {
          slopeStones.push({
            x: w * 0.28 + Math.random() * w * 0.82,
            y: roadY - 125 - Math.random() * 58,
            vx: -38 - Math.random() * 52 - speed * 0.14,
            vy: 30 + Math.random() * 40,
            r: 2.2 + Math.random() * 2.8,
            rot: Math.random() * Math.PI * 2,
            rotV: -4 - Math.random() * 6,
            alpha: 0.55 + Math.random() * 0.35,
          });
          nextSlopeStoneIn = 0.42 + Math.random() * 0.72;
        }

        // Update hillside tumbling stones
        const nextSlope: SlopeStone[] = [];
        for (const ss of slopeStones) {
          ss.vy += 210 * dt;
          ss.x += ss.vx * dt;
          ss.y += ss.vy * dt;
          ss.rot += ss.rotV * dt;
          if (ss.y < roadY - 36 && ss.x > -20) {
            nextSlope.push(ss);
          }
        }
        slopeStones = nextSlope;

        // Spawn rolling stone boulder hazard dropping from the right edge onto the highway
        nextBoulderIn -= dt;
        if (nextBoulderIn <= 0) {
          const rightClear = !obstacles.some((o) => o.x > w - 300);
          if (rightClear) {
            const r = 16 + Math.random() * 4;
            const verts = Array.from({ length: 7 }, (_, k) => ({
              ang: (k / 7) * Math.PI * 2,
              scale: 0.8 + Math.random() * 0.25,
            }));
            boulders.push({
              id: nextId++,
              x: w + 34,
              y: 52 + Math.random() * 20,
              vx: speed + 18 + Math.random() * 22,
              vy: 0,
              r,
              rot: 0,
              rotV: -(4.0 + (speed / 290) * 2.2),
              verts,
            });
            const paceScale = 285 / speed;
            nextBoulderIn = Math.max(4.4, (5.5 + Math.random() * 2.5) * paceScale);
          } else {
            nextBoulderIn = 0.65;
          }
        }

        // Smart autopilot AI — smoothly clears obstacles AND rolling boulders while cursor is away
        if (autoRef.current && bike.y <= 3) {
          const triggerDist = Math.max(106, speed * 0.34);
          const upcomingObs = obstacles.find((o) => {
            const dx = o.x - bike.x;
            return dx > 10 && dx < triggerDist;
          });
          const upcomingBoulder = boulders.find((b) => {
            const dx = b.x - b.r - bike.x;
            return dx > 10 && dx < Math.max(122, triggerDist * 1.15);
          });
          if (upcomingObs || upcomingBoulder) handleJumpDown(true);
        }

        // Move & check obstacle collisions (forgiving arcade hitboxes)
        const bx0 = bike.x - 16;
        const bx1 = bike.x + 19;
        const by0 = bike.y + 8;
        const by1 = bike.y + 44;

        for (const o of obstacles) {
          o.x -= speed * dt;
          if (!o.passed && o.x + o.w < bike.x - 26) {
            o.passed = true;
            if (!autoRef.current) curScore += 15;
          }
          const ox0 = o.x + 9;
          const ox1 = o.x + o.w - 9;
          const oy1 = o.h - 10;
          if (!autoRef.current && bx1 > ox0 && bx0 < ox1 && by0 < oy1 && by1 > 0) {
            setPhase('gameover');
            phaseRef.current = 'gameover';
            shake = 11;
            playBeep(soundRef.current, 145, 0.25, 'sawtooth');
            for (let k = 0; k < 20; k++) {
              const ang = Math.random() * Math.PI;
              particles.push({
                x: bike.x + 12,
                y: bike.y + 18,
                vx: (Math.random() - 0.5) * 280,
                vy: Math.sin(ang) * (120 + Math.random() * 210),
                r: 3 + Math.random() * 3,
                life: 0,
                maxLife: 0.65,
                kind: 'spark',
              });
            }
          }
        }
        obstacles = obstacles.filter((o) => o.x + o.w > -80);

        // Move, bounce, spin & collide rolling highway boulders
        for (const b of boulders) {
          b.x -= b.vx * dt;
          b.vy -= 1040 * dt;
          b.y += b.vy * dt;
          b.rot += b.rotV * dt;
          if (b.y < b.r) {
            b.y = b.r;
            if (Math.abs(b.vy) > 95) {
              b.vy = Math.abs(b.vy) * 0.56;
              // Dusty puff on every rocky bounce!
              for (let k = 0; k < 4; k++) {
                particles.push({
                  x: b.x + (Math.random() - 0.5) * 14,
                  y: 2,
                  vx: -speed * 0.2 + (Math.random() - 0.5) * 90,
                  vy: 24 + Math.random() * 52,
                  r: 2.2 + Math.random() * 2.5,
                  life: 0,
                  maxLife: 0.34 + Math.random() * 0.16,
                  kind: 'dust',
                });
              }
            } else {
              b.vy = 0;
            }
          }

          if (!b.passed && b.x + b.r < bike.x - 26) {
            b.passed = true;
            if (!autoRef.current) curScore += 20;
          }

          if (
            !autoRef.current &&
            bx1 > b.x - b.r * 0.62 &&
            bx0 < b.x + b.r * 0.62 &&
            by0 < b.y + b.r * 0.62 &&
            by1 > b.y - b.r * 0.62
          ) {
            setPhase('gameover');
            phaseRef.current = 'gameover';
            shake = 12;
            playBeep(soundRef.current, 140, 0.25, 'sawtooth');
            for (let k = 0; k < 20; k++) {
              const ang = Math.random() * Math.PI;
              particles.push({
                x: bike.x + 12,
                y: bike.y + 18,
                vx: (Math.random() - 0.5) * 280,
                vy: Math.sin(ang) * (120 + Math.random() * 210),
                r: 3 + Math.random() * 3,
                life: 0,
                maxLife: 0.65,
                kind: 'spark',
              });
            }
          }
        }
        boulders = boulders.filter((b) => b.x + b.r > -60);

        // Move & collect pickups
        for (const p of pickups) {
          p.x -= speed * dt;
          if (!p.collected && Math.hypot(p.x - bike.x, p.y - (bike.y + 28)) < 38) {
            p.collected = true;
            if (!autoRef.current) {
              const pts = p.kind === 'chai' ? 75 : 50;
              curScore += pts;
              popups.push({
                x: p.x,
                y: getRoadY(p.x, scrollDist, roadY) - p.y,
                vy: -58,
                text: `+${pts} ${p.kind === 'chai' ? 'CHAI' : '★'}`,
                color: p.kind === 'chai' ? '#F59E0B' : '#FACC15',
                life: 0,
                maxLife: 0.85,
              });
              playBeep(soundRef.current, p.kind === 'chai' ? 680 : 580, 0.12, 'sine');
            }
            for (let k = 0; k < 10; k++) {
              const a = (k / 10) * Math.PI * 2;
              particles.push({
                x: p.x,
                y: p.y,
                vx: Math.cos(a) * 120,
                vy: Math.sin(a) * 120,
                r: 2.4,
                life: 0,
                maxLife: 0.42,
                kind: 'spark',
              });
            }
          }
        }
        pickups = pickups.filter((p) => !p.collected && p.x > -40);

        const km = scrollDist / 2200;
        const scoreInt = Math.floor(curScore);
        const distRounded = Math.floor(km * 100) / 100;
        const shouldSyncHud = now - lastHudSync > 120;
        if (shouldSyncHud) {
          lastHudSync = now;
          if (distRounded !== lastHudDist) {
            lastHudDist = distRounded;
            setDistanceKm(km);
          }
          if (scoreInt !== lastHudScore) {
            lastHudScore = scoreInt;
            setScore(scoreInt);
          }
        }
        for (let i = MILESTONES.length - 1; i >= 0; i--) {
          if (km >= MILESTONES[i].km) {
            if (MILESTONES[i].alt !== lastHudAlt) {
              lastHudAlt = MILESTONES[i].alt;
              setAltitude(MILESTONES[i].alt);
            }
            if (i > lastMilestoneIdx) {
              lastMilestoneIdx = i;
              setMilestoneBanner(MILESTONES[i].label);
              if (!autoRef.current) playBeep(soundRef.current, 740, 0.22, 'triangle');
            }
            break;
          }
        }
      }

      if (shake > 0) shake = Math.max(0, shake - dt * 28);

      const alive: DustPuff[] = [];
      for (const p of particles) {
        p.life += dt;
        if (p.life < p.maxLife) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.kind === 'dust') p.vy -= 140 * dt;
          alive.push(p);
        }
      }
      particles = alive;

      const alivePop: FloatingText[] = [];
      for (const pp of popups) {
        pp.life += dt;
        if (pp.life < pp.maxLife) {
          pp.y += pp.vy * dt;
          alivePop.push(pp);
        }
      }
      popups = alivePop;

      // ================================================================
      // RENDER REFINED LADAKH WORLD
      // ================================================================
      ctx.save();
      if (shake > 0) {
        ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      }

      // 1) Rich Atmospheric Sky Gradient
      const sky = ctx.createLinearGradient(0, 0, 0, roadY);
      if (isLight) {
        sky.addColorStop(0, '#CFE1EE');
        sky.addColorStop(0.45, '#ECEAE3');
        sky.addColorStop(0.82, '#F7E7D0');
        sky.addColorStop(1, '#F1D4B0');
      } else {
        sky.addColorStop(0, '#041011');
        sky.addColorStop(0.45, '#07191A');
        sky.addColorStop(0.82, '#0E2829');
        sky.addColorStop(1, '#163B3C');
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Stars (Dark mode) or soft clouds (Light mode)
      if (!isLight) {
        for (const s of stars) {
          const tw = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(t * 2.2 + s.ph));
          ctx.fillStyle = `rgba(228, 239, 236, ${(tw * 0.85).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
        for (const cl of clouds) {
          ctx.beginPath();
          ctx.ellipse(cl.x, cl.y, cl.w * 0.5, cl.h * 0.5, 0, 0, Math.PI * 2);
          ctx.ellipse(cl.x - cl.w * 0.24, cl.y + 4, cl.w * 0.3, cl.h * 0.4, 0, 0, Math.PI * 2);
          ctx.ellipse(cl.x + cl.w * 0.26, cl.y + 5, cl.w * 0.32, cl.h * 0.38, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Sun / Moon orb
      const orbX = w * 0.81;
      const orbY = h * 0.24;
      const orbGlow = ctx.createRadialGradient(orbX, orbY, 6, orbX, orbY, 84);
      if (isLight) {
        orbGlow.addColorStop(0, 'rgba(255, 232, 175, 0.96)');
        orbGlow.addColorStop(0.32, 'rgba(234, 150, 72, 0.28)');
        orbGlow.addColorStop(1, 'rgba(234, 150, 72, 0)');
      } else {
        orbGlow.addColorStop(0, 'rgba(228, 239, 236, 0.96)');
        orbGlow.addColorStop(0.38, 'rgba(63, 184, 192, 0.26)');
        orbGlow.addColorStop(1, 'rgba(63, 184, 192, 0)');
      }
      ctx.fillStyle = orbGlow;
      ctx.beginPath();
      ctx.arc(orbX, orbY, 84, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = isLight ? '#F5A65B' : '#E4EFEC';
      ctx.beginPath();
      ctx.arc(orbX, orbY, 21, 0, Math.PI * 2);
      ctx.fill();

      // 2) Three Faceted Himalayan Mountain Layers (lit vs shadow faces!)
      drawFacetedMountains(
        ctx, w, roadY - 40, scrollDist, 0.045, 240,
        [152, 206, 134, 188, 166],
        isLight ? '#A9C0D4' : '#113031',
        isLight ? '#88A2BA' : '#0A2223',
        isLight ? 'rgba(255, 255, 255, 0.88)' : 'rgba(207, 230, 225, 0.42)'
      );
      // Soft atmospheric mist band separating distant snow peaks from golden Ladakh foothills
      const mist = ctx.createLinearGradient(0, roadY - 120, 0, roadY - 36);
      mist.addColorStop(0, 'rgba(255,255,255,0)');
      mist.addColorStop(1, isLight ? 'rgba(246, 232, 210, 0.42)' : 'rgba(22, 59, 60, 0.36)');
      ctx.fillStyle = mist;
      ctx.fillRect(0, roadY - 120, w, 84);

      drawFacetedMountains(
        ctx, w, roadY - 26, scrollDist, 0.11, 210,
        [118, 160, 96, 144, 126],
        isLight ? '#D4A874' : '#143637',
        isLight ? '#B38554' : '#0C2627'
      );

      // Distant whitewashed monastery chorten perched peacefully on the hillside
      const chortenX = w + 120 - ((scrollDist * 0.14) % (w + 340));
      drawChorten(ctx, chortenX, roadY - 42, isLight);

      drawFacetedMountains(
        ctx, w, roadY - 14, scrollDist, 0.21, 175,
        [68, 92, 54, 84, 62],
        isLight ? '#C69766' : '#112F30',
        isLight ? '#A17448' : '#0A2122'
      );

      // Ambient scree stones rolling down the sunlit golden Ladakh slopes
      for (const ss of slopeStones) {
        ctx.save();
        ctx.globalAlpha = ss.alpha;
        ctx.translate(ss.x, ss.y);
        ctx.rotate(ss.rot);
        ctx.fillStyle = isLight ? '#7A563A' : '#35595A';
        ctx.beginPath();
        ctx.moveTo(-ss.r, -ss.r * 0.35);
        ctx.lineTo(ss.r * 0.15, -ss.r);
        ctx.lineTo(ss.r, ss.r * 0.2);
        ctx.lineTo(-ss.r * 0.3, ss.r * 0.85);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Lush green Ladakh Indus/Nubra valley oasis floor (extended downward so dipped hills never show a gap!)
      const valleyGrad = ctx.createLinearGradient(0, roadY - 48, 0, roadY + 32);
      if (isLight) {
        valleyGrad.addColorStop(0, '#6B8E42');
        valleyGrad.addColorStop(0.5, '#527630');
        valleyGrad.addColorStop(1, '#3D5624');
      } else {
        valleyGrad.addColorStop(0, '#1D3330');
        valleyGrad.addColorStop(1, '#101B1E');
      }
      ctx.fillStyle = valleyGrad;
      ctx.fillRect(0, roadY - 38, w, 72);

      // Winding shimmering river strip across oasis floor
      ctx.fillStyle = isLight ? 'rgba(135, 198, 224, 0.48)' : 'rgba(63, 184, 192, 0.22)';
      ctx.beginPath();
      ctx.moveTo(0, roadY - 18);
      for (let x = 0; x <= w; x += 60) {
        ctx.lineTo(x, roadY - 18 + Math.sin((x + scrollDist * 0.28) * 0.012) * 3.5);
      }
      for (let x = w; x >= 0; x -= 60) {
        ctx.lineTo(x, roadY - 11 + Math.sin((x + scrollDist * 0.28) * 0.012) * 3.5);
      }
      ctx.closePath();
      ctx.fill();

      // Scrolling poplar/willow grove silhouettes
      const treeSpan = 92;
      const treeShift = (scrollDist * 0.36) % treeSpan;
      for (let x = -treeShift; x < w + treeSpan; x += treeSpan) {
        ctx.fillStyle = isLight ? '#385C20' : '#122420';
        ctx.beginPath();
        ctx.arc(x + 18, roadY - 31, 10, 0, Math.PI * 2);
        ctx.arc(x + 32, roadY - 35, 12.5, 0, Math.PI * 2);
        ctx.arc(x + 48, roadY - 30, 9.5, 0, Math.PI * 2);
        ctx.fill();
        // Slender Ladakh poplar accent
        ctx.beginPath();
        ctx.ellipse(x + 68, roadY - 36, 4.5, 13, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3) Rich Layered Draped Swags of Authentic OM · MA · NI · PADME · HUM Flags (scaled neatly on mobile!)
      if (w < 640) {
        drawPrayerFlagString(ctx, flagSprites, -20, 14, w + 20, 34, 18, 18, 22, 26, t, 0.0, isLight, 0.72);
        drawPrayerFlagString(ctx, flagSprites, -16, 18, w + 16, 16, 14, 24, 29, 34, t, 2.4, isLight, 0.96);
      } else {
        drawPrayerFlagString(ctx, flagSprites, -30, 20, w + 30, 58, 28, 24, 29, 44, t, 0.0, isLight, 0.66);
        drawPrayerFlagString(ctx, flagSprites, -20, 82, w * 0.62, 18, 17, 30, 36, 48, t, 1.8, isLight, 0.88);
        drawPrayerFlagString(ctx, flagSprites, w * 0.38, 14, w + 30, 90, 17, 30, 36, 52, t, 3.2, isLight, 0.9);
        drawPrayerFlagString(ctx, flagSprites, -25, 22, w + 25, 20, 20, 36, 43, 62, t, 4.4, isLight, 0.98);
      }

      // 4) Persistent Highway Name Plates (high-contrast, crisp world-indexed!)
      const signSpacing = 540;
      const signScroll = scrollDist * 0.88;
      const firstSignIdx = Math.floor((signScroll - 180) / signSpacing);
      const lastSignIdx = Math.ceil((signScroll + w + 180) / signSpacing);
      ctx.font = '700 11px "JetBrains Mono", monospace';
      for (let i = firstSignIdx; i <= lastSignIdx; i++) {
        const signX = i * signSpacing - signScroll;
        if (signX < -180 || signX > w + 180) continue;
        const label = PASS_SIGNS[((i % PASS_SIGNS.length) + PASS_SIGNS.length) % PASS_SIGNS.length];
        const sy = getRoadY(signX, scrollDist, roadY);
        const tw = ctx.measureText(label).width;
        const plateW = Math.max(118, tw + 28);
        const plateH = 31;
        const plateTop = sy - 98;

        // Sturdy double steel posts anchored cleanly into undulating shoulder
        const postInset = Math.min(34, plateW * 0.34);
        ctx.fillStyle = isLight ? '#334155' : '#94A3B8';
        ctx.fillRect(signX - postInset - 3, plateTop + plateH - 2, 6, sy - (plateTop + plateH) + 8);
        ctx.fillRect(signX + postInset - 3, plateTop + plateH - 2, 6, sy - (plateTop + plateH) + 8);
        // High-contrast reflective orange/white hazard stripes on posts
        ctx.fillStyle = '#E8864A';
        ctx.fillRect(signX - postInset - 3, sy - 32, 6, 6);
        ctx.fillRect(signX + postInset - 3, sy - 32, 6, 6);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(signX - postInset - 3, sy - 22, 6, 6);
        ctx.fillRect(signX + postInset - 3, sy - 22, 6, 6);

        // High-contrast BRO yellow-amber highway name plate (crisp shadow + bold border)
        ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
        ctx.beginPath();
        ctx.roundRect(signX - plateW / 2 + 3, plateTop + 3, plateW, plateH, 6);
        ctx.fill();

        ctx.fillStyle = isLight ? '#FDE047' : '#FACC15';
        ctx.beginPath();
        ctx.roundRect(signX - plateW / 2, plateTop, plateW, plateH, 6);
        ctx.fill();

        ctx.strokeStyle = isLight ? '#18181B' : '#07191A';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(signX - plateW / 2, plateTop, plateW, plateH, 6);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(24, 24, 27, 0.35)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.roundRect(signX - plateW / 2 + 4, plateTop + 4, plateW - 8, plateH - 8, 3);
        ctx.stroke();

        ctx.fillStyle = '#18181B';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, signX, plateTop + plateH / 2 + 0.5);
      }
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';

      // Low Dry-Stone Mountain Parapet Kerb Blocks following the undulating road
      const parapetSpan = 160;
      const pShift = (scrollDist * 0.88) % parapetSpan;
      for (let x = -pShift; x < w + parapetSpan; x += parapetSpan) {
        const ky = getRoadY(x + 15, scrollDist, roadY);
        const kSlope = getRoadSlope(x + 15, scrollDist);
        ctx.save();
        ctx.translate(x + 15, ky);
        ctx.rotate(kSlope);
        ctx.fillStyle = isLight ? '#FFFFFF' : '#E4EFEC';
        ctx.strokeStyle = '#18181B';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.roundRect(-15, -14, 30, 14, 2.5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#18181B';
        ctx.fillRect(-15, -7, 30, 7);
        ctx.restore();
      }

      // 5) Undulating Weathered Ladakh Highway Tarmac
      const roadStep = 22;
      // Golden gravel shoulder lip
      ctx.fillStyle = isLight ? '#C6A077' : '#142B2C';
      ctx.beginPath();
      ctx.moveTo(-20, h + 10);
      for (let x = -20; x <= w + roadStep; x += roadStep) {
        ctx.lineTo(x, getRoadY(x, scrollDist, roadY) - 5);
      }
      ctx.lineTo(w + roadStep, h + 10);
      ctx.closePath();
      ctx.fill();

      // Main tarmac ribbon following hill crests & dips
      const roadGrad = ctx.createLinearGradient(0, roadY - 22, 0, h);
      if (isLight) {
        roadGrad.addColorStop(0, '#463F3B');
        roadGrad.addColorStop(0.55, '#312B28');
        roadGrad.addColorStop(1, '#231F1D');
      } else {
        roadGrad.addColorStop(0, '#102627');
        roadGrad.addColorStop(0.55, '#091B1C');
        roadGrad.addColorStop(1, '#051213');
      }
      ctx.fillStyle = roadGrad;
      ctx.beginPath();
      ctx.moveTo(-20, h + 10);
      for (let x = -20; x <= w + roadStep; x += roadStep) {
        ctx.lineTo(x, getRoadY(x, scrollDist, roadY));
      }
      ctx.lineTo(w + roadStep, h + 10);
      ctx.closePath();
      ctx.fill();

      // Crisp shoulder edge line following hill contour
      ctx.strokeStyle = isLight ? 'rgba(255, 250, 240, 0.5)' : 'rgba(207, 230, 225, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = -20; x <= w + roadStep; x += roadStep) {
        const ey = getRoadY(x, scrollDist, roadY) + 3;
        if (x === -20) ctx.moveTo(x, ey);
        else ctx.lineTo(x, ey);
      }
      ctx.stroke();

      // Dashed highway centerline following hill contour & slope
      ctx.fillStyle = isLight ? 'rgba(245, 198, 92, 0.85)' : 'rgba(232, 134, 74, 0.58)';
      const dashW = 48;
      const dashGap = 44;
      const dashShift = scrollDist % (dashW + dashGap);
      for (let x = -dashShift; x < w + dashW; x += dashW + dashGap) {
        const cx = x + dashW * 0.5;
        const cy = getRoadY(cx, scrollDist, roadY) + 31;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(getRoadSlope(cx, scrollDist));
        ctx.fillRect(-dashW * 0.5, -2, dashW, 4);
        ctx.restore();
      }

      // Asphalt micro-grain texture streaks rushing past along road contour!
      ctx.fillStyle = isLight ? 'rgba(255, 255, 255, 0.08)' : 'rgba(207, 230, 225, 0.07)';
      const texMod = 1200;
      for (const pb of pebbles) {
        const px = w - (((scrollDist + pb.offset) % texMod) / texMod) * (w + 120) + 60;
        const py = getRoadY(px, scrollDist, roadY) + pb.yOff;
        ctx.fillRect(px, py, pb.w + (speed - 340) * 0.03, 1.5);
      }

      // Subtle speed lines when tearing fast above 500 px/s
      if (speed > 490 && !autoRef.current) {
        ctx.strokeStyle = isLight ? 'rgba(194, 81, 14, 0.16)' : 'rgba(63, 184, 192, 0.22)';
        ctx.lineWidth = 1.2;
        for (let i = 0; i < 4; i++) {
          const lx = w - (((scrollDist * 1.45 + i * 290) % (w + 260)) - 130);
          const ly = getRoadY(lx, scrollDist, roadY) - 22 - i * 38;
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(lx + 42, ly);
          ctx.stroke();
        }
      }

      // 6) Collectibles (Chai Cups & Stars) hovering above the undulating road
      for (const p of pickups) {
        const py = getRoadY(p.x, scrollDist, roadY) - p.y + Math.sin(t * 5.2 + p.id) * 5;
        ctx.fillStyle = p.kind === 'chai' ? 'rgba(245, 158, 11, 0.18)' : 'rgba(250, 204, 21, 0.18)';
        ctx.beginPath();
        ctx.arc(p.x, py, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = p.kind === 'chai' ? 'rgba(245, 158, 11, 0.26)' : 'rgba(250, 204, 21, 0.26)';
        ctx.beginPath();
        ctx.arc(p.x, py, 13, 0, Math.PI * 2);
        ctx.fill();

        if (p.kind === 'chai') {
          ctx.fillStyle = '#FAF6F1';
          ctx.strokeStyle = '#C2510E';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(p.x - 9, py - 8, 18, 17, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#92400E';
          ctx.fillRect(p.x - 7, py - 5, 14, 3);
          ctx.strokeStyle = isLight ? '#8A4A1C' : '#FCD34D';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(p.x - 3, py - 11);
          ctx.quadraticCurveTo(p.x - 6, py - 16, p.x - 1, py - 21);
          ctx.moveTo(p.x + 3, py - 11);
          ctx.quadraticCurveTo(p.x + 6, py - 16, p.x + 1, py - 21);
          ctx.stroke();
        } else {
          ctx.fillStyle = '#FACC15';
          ctx.beginPath();
          for (let k = 0; k < 10; k++) {
            const ang = (k / 10) * Math.PI * 2 + t * 2.2;
            const rr = k % 2 === 0 ? 10.5 : 4.8;
            const sx = p.x + Math.cos(ang) * rr;
            const sy = py + Math.sin(ang) * rr;
            if (k === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
          ctx.closePath();
          ctx.fill();
        }
      }

      // 7) Hand-Crafted Detailed Obstacles Grounded on Undulating Road
      for (const o of obstacles) {
        const oy = getRoadY(o.x + o.w / 2, scrollDist, roadY);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
        ctx.beginPath();
        ctx.ellipse(o.x + o.w / 2, oy + 2, o.w * 0.56, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();

        if (o.kind === 'rock') {
          // Subtle readability halo behind rock so it stands out immediately
          ctx.fillStyle = isLight ? 'rgba(42, 26, 18, 0.14)' : 'rgba(228, 239, 236, 0.14)';
          ctx.beginPath();
          ctx.ellipse(o.x + o.w / 2, oy - o.h * 0.45, o.w * 0.68, o.h * 0.68, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = isLight ? '#A87D58' : '#3B6E70';
          ctx.strokeStyle = isLight ? '#24150D' : '#E4EFEC';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(o.x - 2, oy + 1);
          ctx.lineTo(o.x + 8, oy - o.h + 5);
          ctx.lineTo(o.x + 21, oy - o.h - 2);
          ctx.lineTo(o.x + o.w - 3, oy - o.h + 9);
          ctx.lineTo(o.x + o.w + 2, oy + 1);
          ctx.closePath();
          ctx.fill();
          // Faceted shadow half
          ctx.fillStyle = isLight ? '#5C402C' : '#163B3C';
          ctx.beginPath();
          ctx.moveTo(o.x + 21, oy - o.h - 2);
          ctx.lineTo(o.x + o.w - 3, oy - o.h + 9);
          ctx.lineTo(o.x + o.w + 2, oy + 1);
          ctx.lineTo(o.x + 17, oy + 1);
          ctx.closePath();
          ctx.fill();
          // Crisp highlight edge + full outer border
          ctx.strokeStyle = isLight ? '#F2D5B3' : '#CFE6E1';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(o.x + 1, oy - 3);
          ctx.lineTo(o.x + 8, oy - o.h + 5);
          ctx.lineTo(o.x + 20, oy - o.h - 1);
          ctx.stroke();

          ctx.strokeStyle = isLight ? '#24150D' : '#E4EFEC';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(o.x - 2, oy + 1);
          ctx.lineTo(o.x + 8, oy - o.h + 5);
          ctx.lineTo(o.x + 21, oy - o.h - 2);
          ctx.lineTo(o.x + o.w - 3, oy - o.h + 9);
          ctx.lineTo(o.x + o.w + 2, oy + 1);
          ctx.closePath();
          ctx.stroke();
        } else if (o.kind === 'cairn') {
          // Stacked mani stones with bold outlines + brighter fluttering prayer flag!
          ctx.strokeStyle = isLight ? '#24150D' : '#E4EFEC';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(o.x + o.w / 2, oy - 36);
          ctx.lineTo(o.x + o.w / 2, oy - 62);
          ctx.stroke();
          ctx.fillStyle = '#EF4444';
          ctx.strokeStyle = isLight ? '#7F1D1D' : '#FECACA';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(o.x + o.w / 2, oy - 62);
          ctx.lineTo(o.x + o.w / 2 + 17, oy - 56 + Math.sin(t * 10 + o.id) * 2.5);
          ctx.lineTo(o.x + o.w / 2, oy - 48);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          const stones = [
            { w: 32, h: 13, y: 0, c: isLight ? '#8A674C' : '#356668' },
            { w: 26, h: 11, y: 12, c: isLight ? '#C99D6E' : '#4C8486' },
            { w: 20, h: 10, y: 22, c: isLight ? '#C2500F' : '#E8864A' },
            { w: 13, h: 9, y: 31, c: isLight ? '#F2D5B3' : '#CFE6E1' },
          ];
          for (const st of stones) {
            ctx.fillStyle = st.c;
            ctx.strokeStyle = isLight ? '#24150D' : '#E4EFEC';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.ellipse(o.x + o.w / 2, oy - st.y - st.h / 2, st.w / 2, st.h / 2, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        } else if (o.kind === 'barricade') {
          // Authentic high-contrast BRO striped yellow-black road barrier + top warning beacons
          ctx.fillStyle = isLight ? '#1E293B' : '#94A3B8';
          ctx.fillRect(o.x + 3, oy - 40, 6, 40);
          ctx.fillRect(o.x + o.w - 9, oy - 40, 6, 40);
          ctx.fillStyle = '#FACC15';
          ctx.fillRect(o.x - 2, oy - 36, o.w + 4, 17);
          ctx.fillStyle = '#18181B';
          for (let sx = 0; sx < o.w + 4; sx += 12) {
            ctx.beginPath();
            ctx.moveTo(o.x - 2 + sx, oy - 36);
            ctx.lineTo(o.x + 4 + sx, oy - 36);
            ctx.lineTo(o.x + sx, oy - 19);
            ctx.lineTo(o.x - 6 + sx, oy - 19);
            ctx.closePath();
            ctx.fill();
          }
          ctx.strokeStyle = isLight ? '#18181B' : '#E4EFEC';
          ctx.lineWidth = 2.0;
          ctx.strokeRect(o.x - 2, oy - 36, o.w + 4, 17);
          // Flashing amber hazard beacons on posts
          const pulse = 0.65 + 0.35 * Math.sin(t * 7 + o.phase);
          ctx.fillStyle = `rgba(249, 115, 22, ${pulse.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(o.x + 6, oy - 42, 4.2, 0, Math.PI * 2);
          ctx.arc(o.x + o.w - 6, oy - 42, 4.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FEF08A';
          ctx.beginPath();
          ctx.arc(o.x + 6, oy - 42, 1.8, 0, Math.PI * 2);
          ctx.arc(o.x + o.w - 6, oy - 42, 1.8, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // High-contrast Glacial Ice Block & Snowdrift (fast layered halo, zero gradient alloc)
          ctx.fillStyle = isLight ? 'rgba(14, 165, 233, 0.16)' : 'rgba(56, 189, 248, 0.18)';
          ctx.beginPath();
          ctx.arc(o.x + o.w * 0.5, oy - 15, 32, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = isLight ? 'rgba(14, 165, 233, 0.2)' : 'rgba(56, 189, 248, 0.24)';
          ctx.beginPath();
          ctx.arc(o.x + o.w * 0.5, oy - 15, 21, 0, Math.PI * 2);
          ctx.fill();

          // Broad frosty base hugging the tarmac with crisp glacial outline
          ctx.fillStyle = isLight ? '#BAE6FD' : '#38BDF8';
          ctx.strokeStyle = isLight ? '#0369A1' : '#E0F2FE';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(o.x - 2, oy + 1);
          ctx.quadraticCurveTo(o.x + 8, oy - 17, o.x + 20, oy - 19);
          ctx.quadraticCurveTo(o.x + 32, oy - 23, o.x + 42, oy - 12);
          ctx.lineTo(o.x + o.w + 2, oy + 1);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Faceted crystalline ice spires (crisp sunlit left vs deep glacial blue right + outline)
          const spires = [
            { bx: 12, bw: 13, h: 26 },
            { bx: 24, bw: 16, h: 36 },
            { bx: 36, bw: 12, h: 23 },
          ];
          for (const sp of spires) {
            const tipX = o.x + sp.bx;
            const tipY = oy - sp.h;
            // Sunlit cyan-white face
            ctx.fillStyle = isLight ? '#E0F2FE' : '#F0F9FF';
            ctx.beginPath();
            ctx.moveTo(tipX - sp.bw * 0.55, oy - 4);
            ctx.lineTo(tipX, tipY);
            ctx.lineTo(tipX, oy - 4);
            ctx.closePath();
            ctx.fill();
            // Deep vivid glacial shadow face
            ctx.fillStyle = isLight ? '#0284C7' : '#0EA5E9';
            ctx.beginPath();
            ctx.moveTo(tipX, tipY);
            ctx.lineTo(tipX + sp.bw * 0.58, oy - 4);
            ctx.lineTo(tipX, oy - 4);
            ctx.closePath();
            ctx.fill();
            // Crisp dark-blue / icy rim outline so every facet pops
            ctx.strokeStyle = isLight ? '#0C4A6E' : '#BAE6FD';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(tipX - sp.bw * 0.55, oy - 4);
            ctx.lineTo(tipX, tipY);
            ctx.lineTo(tipX + sp.bw * 0.58, oy - 4);
            ctx.stroke();
          }

          // Smooth snow crest lip draping across base
          ctx.fillStyle = isLight ? '#FFFFFF' : '#E0F2FE';
          ctx.beginPath();
          ctx.moveTo(o.x - 1, oy + 1);
          ctx.quadraticCurveTo(o.x + 12, oy - 12, o.x + 24, oy - 9);
          ctx.quadraticCurveTo(o.x + 36, oy - 13, o.x + o.w + 1, oy + 1);
          ctx.closePath();
          ctx.fill();

          // Tiny shimmering frost glints above the ice crest
          const twinkle = 0.55 + 0.45 * Math.sin(t * 5.2 + o.phase);
          ctx.fillStyle = isLight
            ? `rgba(2, 132, 199, ${twinkle.toFixed(2)})`
            : `rgba(224, 242, 254, ${twinkle.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(o.x + 24, oy - 39, 2.2, 0, Math.PI * 2);
          ctx.arc(o.x + 11, oy - 28, 1.6, 0, Math.PI * 2);
          ctx.arc(o.x + 37, oy - 25, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 7b) Rolling Down Mountain Boulders (high-contrast, faceted, spinning & bouncing!)
      for (const b of boulders) {
        const byGround = getRoadY(b.x, scrollDist, roadY);
        const bShadowScale = Math.max(0.32, 1 - (b.y - b.r) / 110);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
        ctx.beginPath();
        ctx.ellipse(b.x, byGround + 2, b.r * 1.18 * bShadowScale, 4.6 * bShadowScale, 0, 0, Math.PI * 2);
        ctx.fill();

        // Fast high-visibility halo behind rolling boulder so it never blends into mountains/tarmac
        ctx.fillStyle = isLight ? 'rgba(234, 88, 12, 0.15)' : 'rgba(248, 250, 252, 0.14)';
        ctx.beginPath();
        ctx.arc(b.x, byGround - b.y, b.r * 1.65, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = isLight ? 'rgba(234, 88, 12, 0.22)' : 'rgba(248, 250, 252, 0.2)';
        ctx.beginPath();
        ctx.arc(b.x, byGround - b.y, b.r * 1.28, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(b.x, byGround - b.y);
        ctx.rotate(b.rot);
        ctx.fillStyle = isLight ? '#C27D48' : '#94A3B8';
        ctx.beginPath();
        b.verts.forEach((v, idx) => {
          const px = Math.cos(v.ang) * b.r * v.scale;
          const py = Math.sin(v.ang) * b.r * v.scale;
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = isLight ? '#2A180D' : '#F8FAFC';
        ctx.lineWidth = 2.1;
        ctx.stroke();

        // Bright sunlit rock facet so spinning motion pops clearly
        ctx.fillStyle = isLight ? '#F3D2AE' : '#E2E8F0';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(b.verts[0].ang) * b.r * b.verts[0].scale, Math.sin(b.verts[0].ang) * b.r * b.verts[0].scale);
        ctx.lineTo(Math.cos(b.verts[1].ang) * b.r * b.verts[1].scale, Math.sin(b.verts[1].ang) * b.r * b.verts[1].scale);
        ctx.lineTo(Math.cos(b.verts[2].ang) * b.r * b.verts[2].scale, Math.sin(b.verts[2].ang) * b.r * b.verts[2].scale);
        ctx.closePath();
        ctx.fill();

        // Secondary dark facet for unmistakable 3D boulder look
        ctx.fillStyle = isLight ? '#6B3E21' : '#334155';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(b.verts[4].ang) * b.r * b.verts[4].scale, Math.sin(b.verts[4].ang) * b.r * b.verts[4].scale);
        ctx.lineTo(Math.cos(b.verts[5].ang) * b.r * b.verts[5].scale, Math.sin(b.verts[5].ang) * b.r * b.verts[5].scale);
        ctx.lineTo(Math.cos(b.verts[6].ang) * b.r * b.verts[6].scale, Math.sin(b.verts[6].ang) * b.r * b.verts[6].scale);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = isLight ? 'rgba(42, 24, 13, 0.7)' : 'rgba(15, 23, 42, 0.75)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-b.r * 0.45, -b.r * 0.25);
        ctx.lineTo(b.r * 0.1, b.r * 0.08);
        ctx.lineTo(b.r * 0.45, -b.r * 0.14);
        ctx.stroke();
        ctx.restore();
      }

      // 8) Dust / Smoke / Spark Particles
      for (const p of particles) {
        const alpha = 1 - p.life / p.maxLife;
        if (p.kind === 'dust') ctx.fillStyle = `rgba(218, 184, 144, ${(alpha * 0.58).toFixed(3)})`;
        else if (p.kind === 'smoke')
          ctx.fillStyle = isLight
            ? `rgba(120, 110, 105, ${(alpha * 0.34).toFixed(3)})`
            : `rgba(207, 230, 225, ${(alpha * 0.28).toFixed(3)})`;
        else ctx.fillStyle = `rgba(250, 204, 21, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(
          p.x,
          getRoadY(p.x, scrollDist, roadY) - p.y,
          p.r * (p.kind === 'smoke' ? 1.6 - alpha * 0.6 : 1),
          0,
          Math.PI * 2
        );
        ctx.fill();
      }

      // 9) DETAILED ROYAL ENFIELD HIMALAYAN-STYLE BIKE & ATHLETIC RIDING MAN
      const bikeGroundY = getRoadY(bike.x, scrollDist, roadY);
      const shadowScale = Math.max(0.38, 1 - bike.y / 185);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
      ctx.beginPath();
      ctx.ellipse(bike.x, bikeGroundY + 2, 42 * shadowScale, 5.5 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();

      // Headlight beam & tarmac pool at night
      if (!isLight) {
        ctx.save();
        ctx.translate(bike.x, bikeGroundY - bike.y + bike.susp);
        ctx.rotate(bike.tilt);
        const beam = ctx.createLinearGradient(30, -37, 210, -10);
        beam.addColorStop(0, 'rgba(255, 240, 186, 0.48)');
        beam.addColorStop(0.5, 'rgba(255, 232, 165, 0.16)');
        beam.addColorStop(1, 'rgba(255, 240, 186, 0)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(29, -40);
        ctx.lineTo(210, -64);
        ctx.lineTo(210, 10);
        ctx.lineTo(29, -29);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Wheels stay anchored smoothly on ground while sprung chassis compresses (`bike.susp`)
      ctx.save();
      ctx.translate(bike.x, bikeGroundY - bike.y);
      ctx.rotate(bike.tilt);

      const drawKnobbyWheel = (wx: number, isFront: boolean) => {
        const wy = -14;
        const r = 13.6;

        // Knobby tread lugs rotating with wheel
        ctx.save();
        ctx.translate(wx, wy);
        ctx.rotate(bike.wheelAngle);
        ctx.fillStyle = '#0B1120';
        const lugs = 12;
        for (let k = 0; k < lugs; k++) {
          const a = (k / lugs) * Math.PI * 2;
          ctx.save();
          ctx.rotate(a);
          ctx.fillRect(r - 0.6, -1.7, 2.7, 3.4);
          ctx.restore();
        }

        // Cross spokes
        ctx.strokeStyle = isLight ? 'rgba(229, 231, 235, 0.88)' : 'rgba(148, 163, 184, 0.85)';
        ctx.lineWidth = 1.2;
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(-Math.cos(a) * 10.6, -Math.sin(a) * 10.6);
          ctx.lineTo(Math.cos(a) * 10.6, Math.sin(a) * 10.6);
          ctx.stroke();
        }
        ctx.restore();

        // Rubber tire carcass & alloy inner rim
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 5.2;
        ctx.beginPath();
        ctx.arc(wx, wy, r - 1.2, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = isLight ? '#CBD5E1' : '#64748B';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(wx, wy, r - 3.6, 0, Math.PI * 2);
        ctx.stroke();

        // Disc brake rotor
        ctx.strokeStyle = isLight ? 'rgba(148,163,184,0.85)' : 'rgba(203,213,225,0.6)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(wx, wy, isFront ? 6.2 : 5.1, 0, Math.PI * 2);
        ctx.stroke();

        // Accent axle hub
        ctx.fillStyle = isLight ? '#C2510E' : '#E8864A';
        ctx.beginPath();
        ctx.arc(wx, wy, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.arc(wx, wy, 1.2, 0, Math.PI * 2);
        ctx.fill();
      };

      drawKnobbyWheel(-24, false);
      drawKnobbyWheel(24, true);

      // Sprung chassis + rider bounce together on harmonic suspension
      ctx.save();
      ctx.translate(0, bike.susp);
      const axleY = -14 - bike.susp;

      // Rear swingarm linking grounded axle to sprung frame pivot
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-24, axleY);
      ctx.lineTo(-4, -22);
      ctx.stroke();

      // Rear monoshock / coil spring hint
      ctx.strokeStyle = isLight ? '#C2510E' : '#E8864A';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-14, axleY * 0.55 - 8);
      ctx.lineTo(-8, -28);
      ctx.stroke();

      // Engine block with cooling fins + brushed aluminum skid plate
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.roundRect(-8, -29, 20, 15, 3);
      ctx.fill();
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.1;
      for (let fy = -26; fy <= -19; fy += 2.6) {
        ctx.beginPath();
        ctx.moveTo(-4, fy);
        ctx.lineTo(9, fy);
        ctx.stroke();
      }
      // Curved chrome exhaust header sweeping into upswept muffler
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 2.7;
      ctx.beginPath();
      ctx.moveTo(7, -23);
      ctx.quadraticCurveTo(13, -15, 4, -12);
      ctx.lineTo(-10, -14);
      ctx.lineTo(-34, -21);
      ctx.stroke();
      // Muffler heat shield
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-20, -16.8);
      ctx.lineTo(-34.5, -21);
      ctx.stroke();
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-21, -18.2);
      ctx.lineTo(-33.5, -21.8);
      ctx.stroke();

      // Brushed bash / skid plate
      ctx.fillStyle = isLight ? '#CBD5E1' : '#94A3B8';
      ctx.beginPath();
      ctx.moveTo(-8, -14);
      ctx.lineTo(10, -13);
      ctx.lineTo(15, -18);
      ctx.lineTo(12, -19.5);
      ctx.lineTo(8, -15.5);
      ctx.lineTo(-7, -16);
      ctx.closePath();
      ctx.fill();

      // Main tubular adventure frame
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-22, -31);
      ctx.lineTo(-3, -25);
      ctx.lineTo(14, -36);
      ctx.lineTo(11, -20);
      ctx.stroke();

      // Golden inverted telescopic front forks (USD) telescoping with suspension
      ctx.strokeStyle = '#D4A017';
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.moveTo(14.5, -39.5);
      ctx.lineTo(19.5, (axleY - 39.5) * 0.52);
      ctx.stroke();
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(19.2, (axleY - 39.5) * 0.52);
      ctx.lineTo(24, axleY);
      ctx.stroke();

      // High-mount front adventure beak mudguard
      ctx.fillStyle = isLight ? '#1E293B' : '#334155';
      ctx.beginPath();
      ctx.moveTo(15, -32.5);
      ctx.quadraticCurveTo(26, -34.5, 34, -27.5);
      ctx.quadraticCurveTo(26, -29.5, 16, -29);
      ctx.closePath();
      ctx.fill();

      // Rear fender & aluminum expedition pannier
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.moveTo(-21, -28);
      ctx.lineTo(-34, -27);
      ctx.lineTo(-31, -24);
      ctx.lineTo(-20, -25);
      ctx.closePath();
      ctx.fill();

      // Rear whip flag pole + mini blue fluttering Ladakh prayer ribbon
      ctx.strokeStyle = isLight ? '#475569' : '#94A3B8';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-31, -35);
      ctx.lineTo(-33, -53);
      ctx.stroke();
      const ribWave = Math.sin(t * 14) * 2.2;
      ctx.fillStyle = '#2563EB';
      ctx.beginPath();
      ctx.moveTo(-33, -53);
      ctx.quadraticCurveTo(-40, -52 + ribWave, -46, -49 - ribWave * 0.6);
      ctx.lineTo(-44, -44.5 - ribWave * 0.5);
      ctx.quadraticCurveTo(-39, -46.5 + ribWave, -32.6, -47);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-35.5, -51.2, 2.5, 3.2);

      // Aluminum pannier box with corner straps
      ctx.fillStyle = isLight ? '#C2510E' : '#E8864A';
      ctx.beginPath();
      ctx.roundRect(-32, -37, 16, 15, 2.5);
      ctx.fill();
      ctx.strokeStyle = isLight ? '#7C2D12' : '#1E293B';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-30.5, -35.5, 13, 12);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-32, -31.5, 16, 2);

      // Glowing LED taillight
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.roundRect(-35, -30.5, 3.5, 4.5, 1);
      ctx.fill();
      if (!isLight) {
        const tailGlow = ctx.createRadialGradient(-34, -28.5, 1, -34, -28.5, 12);
        tailGlow.addColorStop(0, 'rgba(239,68,68,0.65)');
        tailGlow.addColorStop(1, 'rgba(239,68,68,0)');
        ctx.fillStyle = tailGlow;
        ctx.beginPath();
        ctx.arc(-34, -28.5, 12, 0, Math.PI * 2);
        ctx.fill();
      }

      // Stepped stitched touring saddle
      ctx.fillStyle = isLight ? '#2B1B12' : '#0F172A';
      ctx.beginPath();
      ctx.moveTo(-21, -33);
      ctx.quadraticCurveTo(-11, -30.5, -1, -32.5);
      ctx.lineTo(1, -29.5);
      ctx.lineTo(-20, -29);
      ctx.closePath();
      ctx.fill();

      // Sculpted adventure fuel tank with diagonal racing stripe
      ctx.fillStyle = isLight ? '#FAF6F1' : '#E8864A';
      ctx.strokeStyle = isLight ? '#9A3412' : '#C2500F';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-3, -32.5);
      ctx.quadraticCurveTo(5, -42, 16, -37.5);
      ctx.lineTo(14.5, -28.5);
      ctx.lineTo(-1, -29);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Diagonal tank accent stripe
      ctx.fillStyle = isLight ? '#C2510E' : '#07191A';
      ctx.beginPath();
      ctx.moveTo(1, -30.5);
      ctx.lineTo(11, -38.8);
      ctx.lineTo(14.2, -37.6);
      ctx.lineTo(5, -29.6);
      ctx.closePath();
      ctx.fill();
      // Front rack mini rail on tank side
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(14.5, -36);
      ctx.lineTo(19.5, -34);
      ctx.stroke();

      // Tall translucent touring windshield fairing
      ctx.fillStyle = isLight ? 'rgba(226, 232, 240, 0.58)' : 'rgba(207, 230, 225, 0.32)';
      ctx.strokeStyle = isLight ? 'rgba(100, 116, 139, 0.6)' : 'rgba(148, 163, 184, 0.65)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(20, -40);
      ctx.quadraticCurveTo(19, -51, 14, -55);
      ctx.lineTo(17.5, -55);
      ctx.quadraticCurveTo(22.5, -50, 23.5, -40);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Round classic LED headlight housing + bezel + amber blinker
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.roundRect(19.5, -41.5, 7, 9, 3);
      ctx.fill();
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.ellipse(26.5, -37, 2.3, 4.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.arc(21.5, -31.8, 1.6, 0, Math.PI * 2);
      ctx.fill();

      // Raised handlebar + rear-view mirror
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(14.5, -39.5);
      ctx.lineTo(11.5, -45.5);
      ctx.lineTo(15.5, -46);
      ctx.stroke();
      // Mirror stalk & oval glass
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(13, -45.5);
      ctx.lineTo(11.5, -52.5);
      ctx.stroke();
      ctx.fillStyle = isLight ? '#94A3B8' : '#CBD5E1';
      ctx.beginPath();
      ctx.ellipse(11, -53, 2.6, 1.7, -0.3, 0, Math.PI * 2);
      ctx.fill();

      // ---- THE RIDING MAN (articulated joints, attack stance on jumps, scarf & adventure helmet) ----
      const airborne = bike.y > 10;
      const standLift = airborne ? Math.min(6.5, (bike.y - 10) * 0.08) : 0;
      const breathBob = Math.sin(t * 10.5) * 0.45;
      const hipX = -8 + standLift * 0.35;
      const hipY = -33 - standLift + breathBob;
      const torsoLean = airborne ? 0.38 : 0.24;

      // Foreground bent leg staying anchored to the footpeg
      const pegX = 1.5;
      const pegY = -15.5 - bike.susp * 0.1;
      const kneeX = 4.5 + standLift * 0.18;
      const kneeY = -26.5 - standLift * 0.35;

      // Riding cargo trousers (thigh + shin)
      ctx.strokeStyle = isLight ? '#2E3440' : '#334155';
      ctx.lineWidth = 7.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(hipX + 1, hipY + 1);
      ctx.lineTo(kneeX, kneeY);
      ctx.lineTo(pegX - 1, pegY - 2.5);
      ctx.stroke();

      // Subtle pant crease highlight + armored knee pad
      ctx.fillStyle = isLight ? '#475569' : '#64748B';
      ctx.beginPath();
      ctx.ellipse(kneeX + 1.5, kneeY + 0.5, 3.2, 3.6, 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Chunky Ladakh touring riding boot
      ctx.fillStyle = isLight ? '#3B2314' : '#0F172A';
      ctx.beginPath();
      ctx.moveTo(pegX - 4.5, pegY - 5);
      ctx.lineTo(pegX + 0.5, pegY - 5);
      ctx.lineTo(pegX + 6.5, pegY + 0.2);
      ctx.lineTo(pegX - 4.5, pegY + 0.8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(pegX - 4.2, pegY - 0.5, 10.2, 1.3); // grippy sole rim

      // Upper body group pivoting from hip
      const shoulderLocalX = 1.5;
      const shoulderLocalY = -15.5;
      const cosL = Math.cos(torsoLean);
      const sinL = Math.sin(torsoLean);
      const shoulderX = hipX + shoulderLocalX * cosL - shoulderLocalY * sinL;
      const shoulderY = hipY + shoulderLocalX * sinL + shoulderLocalY * cosL;

      // Flowing dual-ribbon crimson scarf whipping behind the neck in mountain wind!
      const neckX = shoulderX - 1.5;
      const neckY = shoulderY - 3.5;
      const whip = 10.5 + (speed / 700) * 10;
      const drawScarfWave = (color: string, width: number, phaseOff: number, len: number, dropY: number) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(neckX, neckY + dropY);
        for (let i = 1; i <= 6; i++) {
          ctx.lineTo(
            neckX - i * (len / 6),
            neckY + dropY + Math.sin(t * whip - i * 0.82 + phaseOff) * (1.4 + i * 1.15) - i * 0.45
          );
        }
        ctx.stroke();
      };
      drawScarfWave('#991B1B', 4.4, 0.8, 38, 1.5);
      drawScarfWave(isLight ? '#DC2626' : '#EF4444', 3.4, 0.0, 48, 0);

      ctx.save();
      ctx.translate(hipX, hipY);
      ctx.rotate(torsoLean);

      // Expedition hydration backpack on rider's back
      ctx.fillStyle = isLight ? '#4A5D3F' : '#1E293B';
      ctx.beginPath();
      ctx.roundRect(-14.5, -18.5, 9.5, 16.5, 3.5);
      ctx.fill();
      ctx.strokeStyle = isLight ? '#D97706' : '#E8864A';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-12.5, -12.5);
      ctx.lineTo(-7.5, -12.5);
      ctx.stroke();

      // Touring jacket torso with collar & reflective chest stripe
      ctx.fillStyle = isLight ? '#1E3A5F' : '#163335';
      ctx.beginPath();
      ctx.roundRect(-7.5, -19.5, 15.5, 22, 6);
      ctx.fill();

      // High-vis shoulder yoke & reflective chevron
      ctx.fillStyle = isLight ? '#C2510E' : '#E8864A';
      ctx.beginPath();
      ctx.roundRect(-5.8, -18.2, 13.5, 6.2, 3);
      ctx.fill();
      ctx.fillStyle = isLight ? '#FEF08A' : '#E2E8F0';
      ctx.fillRect(1.5, -10.5, 5.8, 2.1);

      // Backpack chest strap
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-2, -18);
      ctx.lineTo(1.5, -4);
      ctx.stroke();

      // Neck gaiter collar connecting jacket to helmet
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.roundRect(-3.5, -22.5, 8.5, 4.5, 2);
      ctx.fill();

      // Heroic Full-Face Adventure Helmet (shell + stripe + chin bar + sun-peak visor + glossy shield)
      ctx.save();
      ctx.translate(1.5, -27.5);
      ctx.rotate(airborne ? -0.1 : -0.06);

      // Helmet main shell
      ctx.fillStyle = isLight ? '#FAF6F1' : '#F1F5F9';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(0, 0, 9.5, Math.PI * 0.72, Math.PI * 2.18);
      ctx.lineTo(9.8, 4.8); // extended adventure chin bar!
      ctx.lineTo(1.5, 8.2);
      ctx.lineTo(-6.2, 6.2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Sporty racing stripe sweeping back across helmet crown
      ctx.fillStyle = isLight ? '#C2510E' : '#E8864A';
      ctx.beginPath();
      ctx.arc(0, 0, 8.6, Math.PI * 1.15, Math.PI * 1.72);
      ctx.lineTo(3.5, -3.5);
      ctx.lineTo(-6.8, 1.5);
      ctx.closePath();
      ctx.fill();

      // Adventure helmet sun-peak visor extending over brow
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.moveTo(0.5, -7.8);
      ctx.lineTo(14.5, -5.8);
      ctx.lineTo(13.5, -4.1);
      ctx.lineTo(3.5, -4.8);
      ctx.closePath();
      ctx.fill();

      // Tinted curved face shield + crisp diagonal glass reflection
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.moveTo(2.5, -3.2);
      ctx.lineTo(9.6, -2.5);
      ctx.lineTo(9.2, 3.2);
      ctx.lineTo(2.6, 2.2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = isLight ? 'rgba(255,255,255,0.6)' : 'rgba(207,230,225,0.65)';
      ctx.beginPath();
      ctx.moveTo(4.2, -2.2);
      ctx.lineTo(6.2, -2.1);
      ctx.lineTo(5.1, 2);
      ctx.lineTo(3.3, 1.7);
      ctx.closePath();
      ctx.fill();

      // Chin vent detail
      ctx.fillStyle = '#475569';
      ctx.fillRect(6.8, 4.1, 2.4, 1.3);

      ctx.restore();
      ctx.restore();

      // Foreground articulated arm ALWAYS gripping handlebar `(15, -45.5)`!
      const gripX = 14.5;
      const gripY = -45.2;
      const elbowX = (shoulderX + gripX) * 0.5 - 2.2;
      const elbowY = (shoulderY + gripY) * 0.5 + 3.8;

      ctx.strokeStyle = isLight ? '#1E3A5F' : '#163335';
      ctx.lineWidth = 5.4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(shoulderX, shoulderY);
      ctx.lineTo(elbowX, elbowY);
      ctx.lineTo(gripX, gripY);
      ctx.stroke();

      // Reflective cuff & padded elbow guard
      ctx.fillStyle = isLight ? '#475569' : '#64748B';
      ctx.beginPath();
      ctx.arc(elbowX, elbowY, 2.7, 0, Math.PI * 2);
      ctx.fill();

      // Armored riding glove wrapping the handlebar grip
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.ellipse(gripX + 0.5, gripY - 0.3, 3.3, 2.8, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = isLight ? '#C2510E' : '#E8864A';
      ctx.fillRect(gripX - 1.2, gripY - 1.8, 2.4, 1.2);

      ctx.restore(); // end sprung chassis translate
      ctx.restore(); // end bike translate/rotate

      // 10) Floating Score Popups (`+75 CHAI`, `+50 ★`)
      for (const pp of popups) {
        const a = 1 - pp.life / pp.maxLife;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.fillStyle = pp.color;
        ctx.textAlign = 'center';
        ctx.fillText(pp.text, pp.x, pp.y);
        ctx.restore();
      }

      ctx.restore();

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      themeObs.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onWindowBlur);
    };
  }, []);

  return (
    <div className="relative w-full">
      {/* Minimal Floating HUD Telemetry Row */}
      <div className="container-star mb-2.5 flex flex-col gap-2 font-mono text-[10px] uppercase tracking-[0.09em] sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Mountain className="h-3.5 w-3.5 shrink-0 text-star" />
          <span className="font-semibold text-ink">{milestoneBanner}</span>
          <span
            className={`rounded-full border px-2 py-0.5 text-[9px] tracking-[0.08em] transition ${
              autopilot
                ? 'border-line bg-surface-soft text-muted'
                : 'border-accent-border bg-accent-soft text-accent'
            }`}
          >
            <span className="sm:hidden">{autopilot ? 'Auto · Tap to ride' : 'Riding · Tap to jump'}</span>
            <span className="hidden sm:inline">{autopilot ? 'Auto · Hover to ride' : 'You’re riding · Hold Space / Click'}</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end sm:gap-3">
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <span className="text-muted tabular-nums">
              Alt <strong className="ml-1 text-accent">{altitude.toLocaleString()}m</strong>
            </span>
            <span className="text-muted tabular-nums">
              Dist <strong className="ml-1 text-ink">{distanceKm.toFixed(2)} km</strong>
            </span>
            <span className="text-muted tabular-nums">
              Score <strong className="ml-1 text-star">{score}</strong>
            </span>
            {bestScore > 0 && (
              <span className="hidden items-center gap-1 text-star tabular-nums sm:inline-flex">
                <Award className="h-3.5 w-3.5" />
                <span>Best {bestScore}</span>
              </span>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowRules((v) => !v)}
              aria-expanded={showRules}
              className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 transition sm:h-7 ${
                showRules
                  ? 'border-accent bg-accent-soft text-accent'
                  : 'border-line bg-surface/70 text-muted hover:border-accent hover:text-ink'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Rules</span>
            </button>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              disabled={phase !== 'playing'}
              aria-label={paused ? 'Resume game' : 'Pause game'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface/70 text-muted transition hover:border-accent hover:text-ink disabled:opacity-40 sm:h-7 sm:w-7"
            >
              {paused ? <Play className="h-3.5 w-3.5 text-accent" /> : <Pause className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => setSoundOn((s) => !s)}
              aria-label={soundOn ? 'Mute game audio' : 'Enable game audio'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface/70 text-muted transition hover:border-accent hover:text-ink sm:h-7 sm:w-7"
            >
              {soundOn ? <Volume2 className="h-3.5 w-3.5 text-accent" /> : <VolumeX className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Collapsible Rule Book drawer on top of the game */}
      <AnimatePresence>
        {showRules && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="container-star mb-3"
          >
            <div className="relative flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-accent-border/70 bg-surface/90 px-4 py-3 text-xs backdrop-blur-md sm:px-5">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-muted">
                <span><strong className="text-ink">Jump:</strong> Space / ↑ / W / Tap</span>
                <span><strong className="text-ink">Higher Jump:</strong> Hold button or key</span>
                <span><strong className="text-ink">Pause:</strong> P or Pause button</span>
                <span><strong className="text-star">Chai:</strong> +75 pts</span>
                <span><strong className="text-accent">Star:</strong> +50 pts</span>
                <span><strong className="text-ink">Avoid:</strong> Rocks, cairns &amp; barricades</span>
              </div>
              <button
                type="button"
                onClick={() => setShowRules(false)}
                aria-label="Close rule book"
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line text-muted transition hover:border-accent hover:text-accent"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Constrained open Ladakh Stage — no box border, no white wash below */}
      <div className="container-star">
        <div
          ref={wrapRef}
          onPointerEnter={() => {
            hoverRef.current = true;
            if (phaseRef.current === 'playing' && autoRef.current) {
              setAutopilot(false);
              autoRef.current = false;
            }
          }}
          onPointerLeave={() => {
            actionRef.current.resumeAuto();
            if (document.activeElement === wrapRef.current) {
              wrapRef.current?.blur();
            }
          }}
          onPointerDown={() => {
            if (pausedRef.current) return;
            hoverRef.current = true;
            wrapRef.current?.focus({ preventScroll: true });
            actionRef.current.jumpDown();
          }}
          onPointerUp={() => actionRef.current.jumpUp()}
          onPointerCancel={() => actionRef.current.jumpUp()}
          tabIndex={0}
          role="button"
          aria-label="Ladakh mountain bike game — autoplays until your cursor hovers; hold Space or tap for higher jump"
          className="relative h-[340px] w-full cursor-pointer select-none overflow-hidden sm:h-[370px] md:h-[390px] focus-visible:outline-2 focus-visible:outline-accent"
        >
          <canvas ref={canvasRef} className="block h-full w-full touch-none" />

          {/* Soft seamless top & side fades melting openly into page bg — no white wash below the road */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-bg via-bg/40 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-bg via-bg/45 to-transparent sm:w-20"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-bg via-bg/45 to-transparent sm:w-20"
          />

          {/* Paused Overlay */}
          <AnimatePresence>
            {paused && phase === 'playing' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onPointerDown={(e) => e.stopPropagation()}
                className="absolute inset-0 flex items-center justify-center bg-bg/45 p-4 backdrop-blur-[2px]"
              >
                <div className="flex flex-col items-center gap-3 rounded-2xl border border-line-strong bg-surface/92 px-7 py-5 text-center shadow-xl">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-star">Paused</p>
                  <button
                    type="button"
                    onClick={() => setPaused(false)}
                    className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-accent-ink transition hover:scale-105"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>Resume Ride</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Game Over Overlay */}
          <AnimatePresence>
            {phase === 'gameover' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onPointerDown={(e) => e.stopPropagation()}
                className="absolute inset-0 flex items-center justify-center bg-bg/55 p-4 backdrop-blur-sm"
              >
                <motion.div
                  initial={{ scale: 0.92, y: 12 }}
                  animate={{ scale: 1, y: 0 }}
                  className="w-full max-w-xs rounded-3xl border border-accent-border bg-surface p-6 text-center shadow-2xl"
                >
                  <Trophy className="mx-auto h-7 w-7 text-star" />
                  <h3 className="mt-2.5 font-display text-2xl font-bold text-ink">Pass Complete!</h3>
                  <p className="mt-1 font-mono text-[10.5px] uppercase tracking-[0.08em] text-accent">
                    {distanceKm.toFixed(2)} km · {score} pts
                  </p>
                  <p className="mt-1.5 text-xs text-muted">
                    Best Score: <strong className="text-star tabular-nums">{bestScore}</strong>
                  </p>
                  <div className="mt-4 flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => actionRef.current.start()}
                      className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-accent-ink transition hover:scale-105"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Ride Again</span>
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Clean Virtual Controls Bar */}
      <div className="container-star mt-3 flex items-center justify-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            if (pausedRef.current) return;
            hoverRef.current = true;
            if (phaseRef.current === 'playing' && autoRef.current) {
              setAutopilot(false);
              autoRef.current = false;
            }
            actionRef.current.jumpDown();
          }}
          onPointerUp={() => actionRef.current.jumpUp()}
          onPointerLeave={() => actionRef.current.jumpUp()}
          onPointerCancel={() => actionRef.current.jumpUp()}
          disabled={paused || phase !== 'playing'}
          className="inline-flex min-h-[48px] flex-1 max-w-[210px] select-none items-center justify-center gap-2 rounded-full border border-accent-border bg-accent-soft px-5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.09em] text-accent transition hover:bg-accent hover:text-accent-ink active:scale-95 disabled:opacity-45 sm:min-h-[42px] sm:min-w-[132px] sm:flex-initial"
        >
          <ArrowUp className="h-4 w-4" />
          <span>Jump</span>
        </button>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          disabled={phase !== 'playing'}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-line-strong bg-surface px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-ink transition hover:border-accent hover:text-accent active:scale-95 disabled:opacity-45 sm:min-h-[42px]"
        >
          {paused ? <Play className="h-3.5 w-3.5 text-accent" /> : <Pause className="h-3.5 w-3.5" />}
          <span>{paused ? 'Resume' : 'Pause'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setPaused(false);
            actionRef.current.start();
          }}
          aria-label="Restart ride"
          className="inline-flex h-[48px] w-[48px] items-center justify-center rounded-full border border-line-strong bg-surface text-muted transition hover:border-accent hover:text-accent active:scale-95 sm:h-[42px] sm:w-[42px]"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
