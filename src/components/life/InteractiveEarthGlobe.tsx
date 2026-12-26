import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Compass, MapPin, Navigation, Pause, Play, Shuffle } from 'lucide-react';
import { BORDER_MASK_B64, LAND_MASK_B64, MASK_H, MASK_W } from './worldMaskData';

function decodeMask(b64: string): Uint8Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function sampleMask(mask: Uint8Array, latDeg: number, lonDeg: number): boolean {
  const normLon = ((((lonDeg + 180) % 360) + 360) % 360);
  const x = Math.min(MASK_W - 1, Math.floor((normLon / 360) * MASK_W));
  const y = Math.min(MASK_H - 1, Math.max(0, Math.floor(((90 - latDeg) / 180) * MASK_H)));
  const idx = y * MASK_W + x;
  return (mask[idx >> 3] & (1 << (idx & 7))) !== 0;
}

interface WishPlace {
  id: string;
  index: string;
  name: string;
  country: string;
  continent: 'Asia' | 'Europe' | 'North America' | 'South America' | 'Africa' | 'Oceania' | 'Antarctica';
  lat: number;
  lon: number;
  vibe: string;
  note: string;
  isMain?: boolean;
  labelAlign?: 'left' | 'right';
  labelDx?: number;
  labelDy?: number;
}

const PLACES: WishPlace[] = [
  {
    id: 'aligarh',
    index: '00',
    name: 'Aligarh',
    country: 'India · Home',
    continent: 'Asia',
    lat: 27.8974,
    lon: 78.088,
    vibe: 'Home · Quiet Skies',
    note: 'Home — quiet mornings, campus chai stops, warm winter fog, and late-night rooftop stargazing under wide northern skies.',
    isMain: true,
    labelAlign: 'left',
    labelDx: 10,
    labelDy: -6,
  },
  {
    id: 'bengaluru',
    index: '01',
    name: 'Bengaluru',
    country: 'India',
    continent: 'Asia',
    lat: 12.9716,
    lon: 77.5946,
    vibe: 'Garden City & Filter Coffee',
    note: 'The Garden City — rain-tree canopies, monsoon evenings, filter coffee, and cool twilight skies bursting with southern stars.',
    labelAlign: 'left',
    labelDx: 10,
    labelDy: 10,
  },
  {
    id: 'prague',
    index: '02',
    name: 'Prague',
    country: 'Czech Republic',
    continent: 'Europe',
    lat: 50.0755,
    lon: 14.4378,
    vibe: 'Astronomical Clock & Spires',
    note: 'Medieval bridge fog at dawn, warm lantern alleys, and a 600-year-old astronomical clock still keeping cosmic time.',
    labelAlign: 'left',
    labelDx: 12,
    labelDy: 3,
  },
  {
    id: 'edinburgh',
    index: '03',
    name: 'Edinburgh',
    country: 'Scotland, UK',
    continent: 'Europe',
    lat: 55.9533,
    lon: -3.1883,
    vibe: 'Misty Gothic Skies',
    note: 'Cobblestone streets, Arthur’s Seat at dusk, old stone libraries, and crisp northern air under brooding clouds.',
    labelAlign: 'right',
    labelDx: -10,
    labelDy: -6,
  },
  {
    id: 'munich',
    index: '04',
    name: 'Munich',
    country: 'Germany',
    continent: 'Europe',
    lat: 48.1351,
    lon: 11.582,
    vibe: 'Precision & Alpine Light',
    note: 'Engineering museums, quiet river walks, clean German design, and clear views stretching toward the Alps.',
    labelAlign: 'right',
    labelDx: -10,
    labelDy: 13,
  },
  {
    id: 'berlin',
    index: '05',
    name: 'Berlin',
    country: 'Germany',
    continent: 'Europe',
    lat: 52.52,
    lon: 13.405,
    vibe: 'Sound, History & Tech',
    note: 'Raw creative energy, late-night electronic soundscapes, indie bookshops, and streets layered with history.',
    labelAlign: 'left',
    labelDx: 9,
    labelDy: -12,
  },
  {
    id: 'new-york',
    index: '06',
    name: 'New York',
    country: 'United States',
    continent: 'North America',
    lat: 40.7128,
    lon: -74.006,
    vibe: 'Electric Skyline',
    note: 'Midnight subway hum, towering glass silhouettes, museum afternoons, and the pull of a city that never slows down.',
    labelAlign: 'right',
    labelDx: -10,
    labelDy: -5,
  },
  {
    id: 'miami',
    index: '07',
    name: 'Miami',
    country: 'United States',
    continent: 'North America',
    lat: 25.7617,
    lon: -80.1918,
    vibe: 'Neon Coastal Drift',
    note: 'Warm ocean breeze, pastel twilight horizons, palm-lined night drives, and pure coastal soundtrack energy.',
    labelAlign: 'right',
    labelDx: -10,
    labelDy: 9,
  },
  {
    id: 'rio',
    index: '08',
    name: 'Rio de Janeiro',
    country: 'Brazil',
    continent: 'South America',
    lat: -22.9068,
    lon: -43.1729,
    vibe: 'Peaks, Rhythm & Ocean',
    note: 'Granite peaks plunging into Atlantic surf, vibrant street music, and lush rainforest meeting the skyline.',
    labelAlign: 'left',
    labelDx: 10,
    labelDy: 4,
  },
  {
    id: 'cape-town',
    index: '09',
    name: 'Cape Town',
    country: 'South Africa',
    continent: 'Africa',
    lat: -33.9249,
    lon: 18.4241,
    vibe: 'Table Mountain & Southern Stars',
    note: 'Where two oceans meet beneath dramatic sandstone cliffs and the Southern Cross blazes bright overhead.',
    labelAlign: 'left',
    labelDx: 10,
    labelDy: 4,
  },
  {
    id: 'tokyo',
    index: '10',
    name: 'Tokyo',
    country: 'Japan',
    continent: 'Asia',
    lat: 35.6762,
    lon: 139.6503,
    vibe: 'Quiet Craft & Future Neon',
    note: 'Precision robotics, JAXA spaceflight inspiration, glowing midnight alleys, and serene shrines tucked in between.',
    labelAlign: 'left',
    labelDx: 10,
    labelDy: 4,
  },
  {
    id: 'sydney',
    index: '11',
    name: 'Sydney',
    country: 'Australia',
    continent: 'Oceania',
    lat: -33.8688,
    lon: 151.2093,
    vibe: 'Harbor Light & Surf',
    note: 'Iconic curved sails over deep blue harbor water, coastal cliff walks, and crisp southern hemisphere skies.',
    labelAlign: 'left',
    labelDx: 10,
    labelDy: 4,
  },
  {
    id: 'mcmurdo',
    index: '12',
    name: 'McMurdo Station',
    country: 'Antarctica',
    continent: 'Antarctica',
    lat: -77.8419,
    lon: 166.6863,
    vibe: 'Polar Aurora & Pure Silence',
    note: 'The quietest edge of Earth — endless ice horizons, Bortle 1 darkness, and auroras dancing over research domes.',
    labelAlign: 'left',
    labelDx: 10,
    labelDy: 4,
  },
];

// Aligarh acts as the MAIN origin hub for all great-circle arcs
const ALIGARH_HOME = PLACES[0];

function degToRad(d: number) {
  return (d * Math.PI) / 180;
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = degToRad(lat2 - lat1);
  const dLon = degToRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(degToRad(lat1)) * Math.cos(degToRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function latLonToUnitVec(latDeg: number, lonDeg: number): [number, number, number] {
  const lat = degToRad(latDeg);
  const lon = degToRad(lonDeg);
  return [Math.cos(lat) * Math.sin(lon), -Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
}

function projectUnitVec(
  vx: number,
  vy: number,
  vz: number,
  cosLon: number,
  sinLon: number,
  cosLat: number,
  sinLat: number,
  r: number,
  cx: number,
  cy: number
) {
  // Rotate longitude around Y axis
  const x1 = vx * cosLon - vz * sinLon;
  const z1 = vx * sinLon + vz * cosLon;
  // Tilt latitude around X axis
  const y2 = vy * cosLat + z1 * sinLat;
  const z2 = -vy * sinLat + z1 * cosLat;

  const fov = 3.6;
  const persp = fov / (fov - z2 * 0.72);
  return {
    sx: cx + x1 * r * persp,
    sy: cy + y2 * r * persp,
    z: z2,
    scale: persp,
  };
}

interface GlobeParticle {
  vx: number;
  vy: number;
  vz: number;
  dx: number; // interactive screen-space spring offset
  dy: number;
  velX: number;
  velY: number;
  kind: 0 | 1 | 2; // 0 ocean, 1 land interior, 2 exact country border/coastline
  size: number;
  baseAlpha: number;
  twPhase: number;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  life: number;
  maxLife: number;
}

interface Palette {
  landRgb: string;
  landDimRgb: string;
  oceanRgb: string;
  accentRgb: string;
  starRgb: string;
  inkRgb: string;
  glowRgba: string;
  isLight: boolean;
}

function readPalette(): Palette {
  const isLight = document.documentElement.getAttribute('data-theme') === 'light';
  return isLight
    ? {
        landRgb: '43, 27, 18',        // Crisp espresso land dots on ivory
        landDimRgb: '140, 114, 96',   // Soft warm taupe back hemisphere
        oceanRgb: '122, 99, 85',      // Subtle ocean texture
        accentRgb: '194, 80, 15',     // Burnt orange reactive glow & arcs
        starRgb: '138, 106, 85',      // Secondary warm brown active pins
        inkRgb: '42, 26, 18',
        glowRgba: 'rgba(194, 80, 15, 0.10)',
        isLight: true,
      }
    : {
        landRgb: '207, 230, 225',     // Pale aqua-cream land dots #CFE6E1
        landDimRgb: '48, 92, 94',     // Muted deep teal back hemisphere
        oceanRgb: '63, 184, 192',     // Whisper-subtle teal ocean lattice
        accentRgb: '63, 184, 192',    // Teal arcs & hover glow #3FB8C0
        starRgb: '232, 134, 74',      // Orange active pins & cursor flare #E8864A
        inkRgb: '228, 239, 236',
        glowRgba: 'rgba(15, 58, 59, 0.35)',
        isLight: false,
      };
}

function normalizeAngleDiff(a: number) {
  let d = a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

const REGION_FILTERS = ['All', 'Asia', 'Europe', 'Americas', 'Africa', 'Oceania', 'Antarctica'] as const;
type RegionFilter = (typeof REGION_FILTERS)[number];

function matchesRegion(continent: string, filter: RegionFilter): boolean {
  if (filter === 'All') return true;
  if (filter === 'Americas') return continent === 'North America' || continent === 'South America';
  return continent === filter;
}

export function InteractiveEarthGlobe() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [selectedId, setSelectedId] = useState<string>(PLACES[0].id);
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('All');
  const [autoSpin, setAutoSpin] = useState(true);
  const [showArcs, setShowArcs] = useState(true);

  const selectedRef = useRef(selectedId);
  const autoSpinRef = useRef(autoSpin);
  const showArcsRef = useRef(showArcs);
  const targetViewRef = useRef<{ lat: number; lon: number } | null>(null);
  const triggerRippleRef = useRef<((lat: number, lon: number) => void) | null>(null);

  useEffect(() => {
    selectedRef.current = selectedId;
  }, [selectedId]);

  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  useEffect(() => {
    showArcsRef.current = showArcs;
  }, [showArcs]);

  const focusPlace = (pl: WishPlace) => {
    setSelectedId(pl.id);
    targetViewRef.current = { lat: degToRad(pl.lat), lon: degToRad(pl.lon) };
    triggerRippleRef.current?.(pl.lat, pl.lon);
  };

  // Build ~23,000+ razor-sharp particles directly from 720x360 real Natural Earth land & country-border masks!
  const baseParticles = useMemo<GlobeParticle[]>(() => {
    const landMask = decodeMask(LAND_MASK_B64);
    const borderMask = decodeMask(BORDER_MASK_B64);
    const arr: GlobeParticle[] = [];

    // 1) Uniform 54,000-point Fibonacci sphere filtered to real countries (~15,800 land dots + sparse ocean shimmer)
    const fibTotal = 54000;
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < fibTotal; i++) {
      const y = 1 - (i / (fibTotal - 1)) * 2;
      const rr = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      const vx = Math.cos(theta) * rr;
      const vz = Math.sin(theta) * rr;
      const lat = Math.asin(Math.max(-1, Math.min(1, y))) * (180 / Math.PI);
      const lon = Math.atan2(vx, vz) * (180 / Math.PI);

      if (sampleMask(landMask, lat, lon)) {
        const isBorder = sampleMask(borderMask, lat, lon);
        arr.push({
          vx,
          vy: -y, // canvas Y points down
          vz,
          dx: 0,
          dy: 0,
          velX: 0,
          velY: 0,
          kind: isBorder ? 2 : 1,
          size: isBorder ? 1.55 : 1.18,
          baseAlpha: isBorder ? 0.95 : 0.72,
          twPhase: (i * 0.29) % (Math.PI * 2),
        });
      } else if (i % 38 === 0) {
        // ~1,400 whisper-subtle Fibonacci ocean glimmer dots
        arr.push({
          vx,
          vy: -y,
          vz,
          dx: 0,
          dy: 0,
          velX: 0,
          velY: 0,
          kind: 0,
          size: 0.9,
          baseAlpha: 0.22,
          twPhase: (i * 0.53) % (Math.PI * 2),
        });
      }
    }

    // 2) Crisp dedicated coastline & country-border tracing dots so every country boundary pops cleanly!
    let bIdx = 0;
    for (let y = 0; y < MASK_H; y++) {
      const lat = 90 - ((y + 0.5) / MASK_H) * 180;
      const cosLat = Math.max(0.18, Math.cos(degToRad(lat)));
      const stride = cosLat < 0.45 ? 3 : 2;
      for (let x = 0; x < MASK_W; x += stride) {
        const bitIdx = y * MASK_W + x;
        if ((borderMask[bitIdx >> 3] & (1 << (bitIdx & 7))) === 0) continue;
        bIdx++;
        const lon = ((x + 0.5) / MASK_W) * 360 - 180;
        const [vx, vy, vz] = latLonToUnitVec(lat, lon);
        arr.push({
          vx,
          vy,
          vz,
          dx: 0,
          dy: 0,
          velX: 0,
          velY: 0,
          kind: 2,
          size: 1.48,
          baseAlpha: 0.96,
          twPhase: (bIdx * 0.17) % (Math.PI * 2),
        });
      }
    }

    return arr;
  }, []);

  // Precompute great-circle SLERP arcs radiating straight from ALIGARH (MAIN) to every destination across all 7 continents
  const arcs = useMemo(() => {
    const home = PLACES[0];
    const v1 = latLonToUnitVec(home.lat, home.lon);
    return PLACES.slice(1).map((dest, idx) => {
      const v2 = latLonToUnitVec(dest.lat, dest.lon);
      const dot = Math.max(-1, Math.min(1, v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2]));
      const omega = Math.acos(dot);
      const sinO = Math.sin(omega);
      const steps = 42;
      const pts: [number, number, number][] = [];
      const maxAlt = 0.08 + (omega / Math.PI) * 0.36;
      for (let k = 0; k <= steps; k++) {
        const s = k / steps;
        let x: number;
        let y: number;
        let z: number;
        if (sinO < 0.001) {
          x = v1[0];
          y = v1[1];
          z = v1[2];
        } else {
          const ca = Math.sin((1 - s) * omega) / sinO;
          const cb = Math.sin(s * omega) / sinO;
          x = ca * v1[0] + cb * v2[0];
          y = ca * v1[1] + cb * v2[1];
          z = ca * v1[2] + cb * v2[2];
        }
        const lift = 1 + Math.sin(s * Math.PI) * maxAlt;
        pts.push([x * lift, y * lift, z * lift]);
      }
      return { from: home.id, to: dest.id, pts, phase: (idx * 0.17) % 1 };
    });
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let pal = readPalette();
    const themeObs = new MutationObserver(() => {
      pal = readPalette();
    });
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });

    // Local mutable spring copy of particles
    const particles = baseParticles.map((p) => ({ ...p }));
    let ripples: Ripple[] = [];

    let w = 0;
    let h = 0;
    // Start framed facing Aligarh (MAIN) with Europe & Africa sweeping around it
    let viewLat = degToRad(26);
    let viewLon = degToRad(48);
    let velLat = 0;
    let velLon = 0;
    let dragging = false;
    let moved = false;
    let lastX = 0;
    let lastY = 0;
    let t = 0;

    // Cursor / touch interactive repulsion field (mcmr-git/particle-globe physics!)
    const mouse = { x: -9999, y: -9999, active: false };
    let pinHits: { pl: WishPlace; x: number; y: number }[] = [];

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      w = Math.max(280, Math.round(rect.width));
      h = Math.max(360, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    triggerRippleRef.current = (latDeg: number, lonDeg: number) => {
      const r = Math.min(w, h) * (w < 640 ? 0.33 : 0.38);
      const cx = w * 0.5;
      const cy = h * 0.5;
      const [vx, vy, vz] = latLonToUnitVec(latDeg, lonDeg);
      const p = projectUnitVec(vx, vy, vz, Math.cos(viewLon), Math.sin(viewLon), Math.cos(viewLat), Math.sin(viewLat), r, cx, cy);
      ripples.push({ x: p.sx, y: p.sy, r: 6, maxR: r * 0.52, life: 0, maxLife: 46 });
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
      dragging = true;
      moved = false;
      targetViewRef.current = null;
      lastX = e.clientX;
      lastY = e.clientY;
      velLat = 0;
      velLon = 0;
      canvas.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      if (Math.hypot(dx, dy) > 2.5) moved = true;
      lastX = e.clientX;
      lastY = e.clientY;
      velLon = -dx * 0.0062;
      velLat = dy * 0.0055;
      viewLon += velLon;
      viewLat = Math.max(-1.12, Math.min(1.12, viewLat + velLat));
    };

    const onPointerUp = (e: PointerEvent) => {
      dragging = false;
      if (!moved) {
        const rect = canvas.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        // Click a city pin to focus it
        let hit: WishPlace | null = null;
        let bestD = 26;
        for (const hPin of pinHits) {
          const d = Math.hypot(hPin.x - px, hPin.y - py);
          if (d < bestD) {
            bestD = d;
            hit = hPin.pl;
          }
        }
        if (hit) {
          focusPlace(hit);
        } else {
          // Playful tactile particle shockwave wherever you tap on the globe!
          ripples.push({ x: px, y: py, r: 8, maxR: Math.min(w, h) * 0.44, life: 0, maxLife: 42 });
          for (const p of particles) {
            const pPos = projectUnitVec(
              p.vx, p.vy, p.vz,
              Math.cos(viewLon), Math.sin(viewLon),
              Math.cos(viewLat), Math.sin(viewLat),
              Math.min(w, h) * 0.41, w * 0.5, h * 0.5
            );
            const dx = pPos.sx - px;
            const dy = pPos.sy - py;
            const dist = Math.hypot(dx, dy);
            if (dist < 130 && dist > 1) {
              const force = (1 - dist / 130) * 16;
              p.velX += (dx / dist) * force;
              p.velY += (dy / dist) * force;
            }
          }
        }
      }
    };

    const onPointerLeave = () => {
      mouse.active = false;
      mouse.x = -9999;
      mouse.y = -9999;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(stage);

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('pointerleave', onPointerLeave);

    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    );
    io.observe(stage);

    let rafId = 0;

    const render = () => {
      if (!visible || document.hidden) {
        if (!reduced) rafId = requestAnimationFrame(render);
        return;
      }

      if (!reduced) t += 0.012;

      if (!dragging) {
        const target = targetViewRef.current;
        if (target) {
          const dLon = normalizeAngleDiff(target.lon - viewLon);
          const dLat = target.lat - viewLat;
          viewLon += dLon * 0.085;
          viewLat += dLat * 0.085;
          if (Math.abs(dLon) < 0.004 && Math.abs(dLat) < 0.004) {
            targetViewRef.current = null;
          }
        } else {
          viewLon += velLon;
          viewLat = Math.max(-1.12, Math.min(1.12, viewLat + velLat));
          velLon *= 0.94;
          velLat *= 0.94;
          if (autoSpinRef.current && !reduced && Math.abs(velLon) < 0.0006) {
            viewLon += 0.0076;
          }
        }
      }

      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.5;
      const cy = h * 0.5;
      const r = Math.min(w, h) * (w < 640 ? 0.33 : 0.38);
      const repR = Math.max(76, r * 0.38);

      const cosLon = Math.cos(viewLon);
      const sinLon = Math.sin(viewLon);
      const cosLat = Math.cos(viewLat);
      const sinLat = Math.sin(viewLat);

      // Soft ethereal atmospheric halo floating directly on background (no box!)
      const halo = ctx.createRadialGradient(cx, cy, r * 0.52, cx, cy, r * 1.24);
      halo.addColorStop(0, pal.glowRgba);
      halo.addColorStop(0.7, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.24, 0, Math.PI * 2);
      ctx.fill();

      // Subtle circular equator/limb hairline so the floating sphere silhouette reads crisply
      ctx.strokeStyle = pal.isLight ? 'rgba(43, 27, 18, 0.09)' : 'rgba(198, 214, 255, 0.1)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.01, 0, Math.PI * 2);
      ctx.stroke();

      // Ultra-fast fillRect batching draws 23,000+ crisp country & border dots at locked 60fps!
      const mx = mouse.x;
      const my = mouse.y;

      const backOcean: [number, number, number][] = [];
      const backLand: [number, number, number][] = [];
      const frontOcean: [number, number, number][] = [];
      const frontLand: [number, number, number][] = [];
      const frontBorder: [number, number, number][] = [];
      const hotGlow: [number, number, number, number][] = [];

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const proj = projectUnitVec(p.vx, p.vy, p.vz, cosLon, sinLon, cosLat, sinLat, r, cx, cy);

        // Cursor/touch repulsion field (strongest on front hemisphere!)
        if (!reduced && mouse.active && !dragging) {
          const rx = proj.sx + p.dx - mx;
          const ry = proj.sy + p.dy - my;
          const dist = Math.hypot(rx, ry);
          if (dist < repR && dist > 0.5 && proj.z > -0.22) {
            const strength = (1 - dist / repR) * (p.kind > 0 ? 4.6 : 2.1);
            p.velX += (rx / dist) * strength;
            p.velY += (ry / dist) * strength;
          }
        }

        // Elastic spring return to exact coastline/border coordinate
        p.velX += -p.dx * 0.09;
        p.velY += -p.dy * 0.09;
        p.velX *= 0.79;
        p.velY *= 0.79;
        p.dx += p.velX;
        p.dy += p.velY;

        const sx = proj.sx + p.dx;
        const sy = proj.sy + p.dy;
        const depthT = Math.max(0, Math.min(1, (proj.z + 1) * 0.5));
        const proxDist = mouse.active ? Math.hypot(sx - mx, sy - my) : 9999;
        const prox = Math.max(0, 1 - proxDist / (repR * 1.4));
        const dispGlow = Math.min(1, Math.hypot(p.dx, p.dy) / 14);

        if (prox > 0.24 || dispGlow > 0.3) {
          const sz = Math.max(1.2, p.size * proj.scale + prox * 1.4);
          const alpha = Math.min(1, 0.55 + prox * 0.45 + dispGlow * 0.25);
          hotGlow.push([sx, sy, sz, alpha]);
        } else if (p.kind === 2) {
          const sz = Math.max(1.15, p.size * proj.scale * (0.72 + depthT * 0.42));
          if (proj.z >= -0.02) frontBorder.push([sx, sy, sz]);
          else backLand.push([sx, sy, sz * 0.8]);
        } else if (p.kind === 1) {
          const sz = Math.max(0.95, p.size * proj.scale * (0.68 + depthT * 0.42));
          if (proj.z >= -0.02) frontLand.push([sx, sy, sz]);
          else backLand.push([sx, sy, sz * 0.8]);
        } else {
          const sz = Math.max(0.75, p.size * (0.62 + depthT * 0.38));
          if (proj.z >= -0.02) frontOcean.push([sx, sy, sz]);
          else backOcean.push([sx, sy, sz]);
        }
      }

      const paintRects = (pts: [number, number, number][], fill: string) => {
        if (!pts.length) return;
        ctx.fillStyle = fill;
        for (let i = 0; i < pts.length; i++) {
          const [x, y, sz] = pts[i];
          const half = sz * 0.5;
          ctx.fillRect(x - half, y - half, sz, sz);
        }
      };

      paintRects(backOcean, `rgba(${pal.oceanRgb}, ${pal.isLight ? 0.06 : 0.07})`);
      paintRects(backLand, `rgba(${pal.landDimRgb}, ${pal.isLight ? 0.16 : 0.18})`);
      paintRects(frontOcean, `rgba(${pal.oceanRgb}, ${pal.isLight ? 0.15 : 0.18})`);
      paintRects(frontLand, `rgba(${pal.landRgb}, ${pal.isLight ? 0.56 : 0.62})`);
      // Exact crisp country borders & coastlines pop distinctly over land interiors!
      paintRects(frontBorder, `rgba(${pal.landRgb}, ${pal.isLight ? 0.96 : 0.98})`);

      for (let i = 0; i < hotGlow.length; i++) {
        const [x, y, sz, a] = hotGlow[i];
        ctx.fillStyle = `rgba(${pal.accentRgb}, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, sz * 0.72, 0, Math.PI * 2);
        ctx.fill();
      }

      // Great-circle flight arcs linking the 5 wish-list destinations
      if (showArcsRef.current) {
        const sel = selectedRef.current;
        for (const arc of arcs) {
          const isActiveArc = sel === arc.from || sel === arc.to;
          ctx.lineWidth = isActiveArc ? 1.85 : 1.05;
          for (let i = 0; i < arc.pts.length - 1; i++) {
            const p0 = projectUnitVec(arc.pts[i][0], arc.pts[i][1], arc.pts[i][2], cosLon, sinLon, cosLat, sinLat, r, cx, cy);
            const p1 = projectUnitVec(arc.pts[i + 1][0], arc.pts[i + 1][1], arc.pts[i + 1][2], cosLon, sinLon, cosLat, sinLat, r, cx, cy);
            if (p0.z < -0.15 && p1.z < -0.15) continue;
            const vis = Math.max(0.12, Math.min(1, (p0.z + p1.z) * 0.5 + 0.45));
            ctx.strokeStyle = `rgba(${isActiveArc ? pal.accentRgb : pal.starRgb}, ${((isActiveArc ? 0.78 : 0.34) * vis).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(p0.sx, p0.sy);
            ctx.lineTo(p1.sx, p1.sy);
            ctx.stroke();
          }

          // Racing pulse packet
          const pulseT = (t * 0.24 + arc.phase) % 1;
          const pt3 = arc.pts[Math.floor(pulseT * (arc.pts.length - 1))];
          const pt = projectUnitVec(pt3[0], pt3[1], pt3[2], cosLon, sinLon, cosLat, sinLat, r, cx, cy);
          if (pt.z > -0.05) {
            ctx.fillStyle = `rgba(${pal.accentRgb}, 0.28)`;
            ctx.beginPath();
            ctx.arc(pt.sx, pt.sy, 6.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = `rgba(${pal.starRgb}, 0.98)`;
            ctx.beginPath();
            ctx.arc(pt.sx, pt.sy, 2.3, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Clickable pins for all 5 wish-list cities
      pinHits = [];
      for (const pl of PLACES) {
        const [vx, vy, vz] = latLonToUnitVec(pl.lat, pl.lon);
        const p = projectUnitVec(vx, vy, vz, cosLon, sinLon, cosLat, sinLat, r, cx, cy);
        if (p.z < 0.02) continue;
        pinHits.push({ pl, x: p.sx, y: p.sy });

        const active = selectedRef.current === pl.id;
        const main = Boolean(pl.isMain);
        const pulse = 0.5 + 0.5 * Math.sin(t * 4.5 + pl.lon);

        // Pulsing halo ring (extra bold on Aligarh MAIN & active city)
        ctx.strokeStyle = `rgba(${main || active ? pal.starRgb : pal.accentRgb}, ${(
          active ? 0.62 + pulse * 0.36 : main ? 0.52 + pulse * 0.35 : 0.32 + pulse * 0.22
        ).toFixed(3)})`;
        ctx.lineWidth = active || main ? 1.85 : 1.1;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, (active ? 10 : main ? 8.5 : 5.8) + pulse * 5.2, 0, Math.PI * 2);
        ctx.stroke();

        // Pin dot
        ctx.fillStyle = `rgba(${main || active ? pal.starRgb : pal.accentRgb}, 1)`;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, active ? 5.6 : main ? 5.0 : 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = pal.isLight ? '#FAF4ED' : '#07191A';
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, active || main ? 2.1 : 1.3, 0, Math.PI * 2);
        ctx.fill();

        // Smart non-overlapping floating city label
        ctx.font = active || main ? '600 10.5px "JetBrains Mono", monospace' : '500 9px "JetBrains Mono", monospace';
        const label = main ? 'ALIGARH · HQ' : pl.name.toUpperCase();
        ctx.textAlign = pl.labelAlign ?? 'left';
        const lx = p.sx + (pl.labelDx ?? 10);
        const ly = p.sy + (pl.labelDy ?? 3.5);
        ctx.fillStyle = pal.isLight
          ? active || main ? 'rgba(43, 27, 18, 0.98)' : 'rgba(43, 27, 18, 0.72)'
          : active || main ? 'rgba(243, 245, 252, 0.98)' : 'rgba(243, 245, 252, 0.72)';
        ctx.fillText(label, lx, ly);
        ctx.textAlign = 'left';
      }

      // Click ripple waves
      const nextRipples: Ripple[] = [];
      for (const rp of ripples) {
        rp.life += 1;
        const p = rp.life / rp.maxLife;
        if (p < 1) {
          const ease = 1 - Math.pow(1 - p, 3);
          ctx.strokeStyle = `rgba(${pal.accentRgb}, ${((1 - p) * 0.55).toFixed(3)})`;
          ctx.lineWidth = 1.6 * (1 - p) + 0.4;
          ctx.beginPath();
          ctx.arc(rp.x, rp.y, rp.r + ease * rp.maxR, 0, Math.PI * 2);
          ctx.stroke();
          nextRipples.push(rp);
        }
      }
      ripples = nextRipples;

      if (!reduced) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      themeObs.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [baseParticles, arcs]);

  const activePlace = PLACES.find((p) => p.id === selectedId) ?? PLACES[0];
  const activeIdx = PLACES.findIndex((p) => p.id === activePlace.id);
  const homePlace = PLACES[0];
  const wishlistPlaces = useMemo(
    () => PLACES.filter((p) => !p.isMain && matchesRegion(p.continent, regionFilter)),
    [regionFilter]
  );
  const distFromHome = haversineKm(ALIGARH_HOME.lat, ALIGARH_HOME.lon, activePlace.lat, activePlace.lon);

  const pickRandom = () => {
    const others = PLACES.filter((p) => p.id !== selectedId);
    focusPlace(others[Math.floor(Math.random() * others.length)]);
  };

  const stepPlace = (delta: number) => {
    const nextIdx = (activeIdx + delta + PLACES.length) % PLACES.length;
    focusPlace(PLACES[nextIdx]);
  };

  return (
    /* Boxless open composition: pure floating particle globe directly on the page background! */
    <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-10">
      {/* Pure Floating 3D Interactive Particle Globe (ZERO box/border/surface!) */}
      <div className="relative min-w-0 lg:col-span-7">
        <div
          ref={stageRef}
          className="relative mx-auto aspect-square w-full max-w-[320px] cursor-grab active:cursor-grabbing sm:max-w-[440px] lg:max-w-[540px]"
        >
          <canvas
            ref={canvasRef}
            aria-label="Interactive particle globe featuring Edinburgh, Munich, Berlin, New York, and Miami"
            className="block h-full w-full touch-none"
          />
        </div>

        {/* Minimal airy inline controls floating beneath the globe */}
        <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-muted">
          <span className="sm:hidden">Drag to spin · Tap a pin</span>
          <span className="hidden sm:inline">Move cursor to scatter dots · Drag to spin · Tap for ripple</span>
          <span className="hidden h-3 w-[1px] bg-line-strong sm:inline-block" />
          <button
            type="button"
            onClick={() => setAutoSpin((s) => !s)}
            className={`inline-flex min-h-[28px] items-center gap-1 transition hover:text-accent ${
              autoSpin ? 'text-accent' : 'text-muted'
            }`}
          >
            {autoSpin ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            <span>{autoSpin ? 'Spinning' : 'Paused'}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowArcs((v) => !v)}
            className={`inline-flex min-h-[28px] items-center gap-1 transition hover:text-accent ${
              showArcs ? 'text-accent' : 'text-muted'
            }`}
          >
            <Compass className="h-3 w-3" />
            <span>{showArcs ? 'Routes On' : 'Routes Off'}</span>
          </button>
        </div>
      </div>

      {/* Right Interactive Boarding-Pass & Wishlist Stamp Board */}
      <div className="flex min-w-0 flex-col gap-4 sm:gap-5 lg:col-span-5">
        {/* Featured Aligarh Home Base Milestone Banner */}
        <button
          type="button"
          onClick={() => focusPlace(homePlace)}
          className={`group flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-all duration-200 hover:-translate-y-0.5 ${
            activePlace.id === homePlace.id
              ? 'border-accent-border bg-accent-soft/75 shadow-[var(--shadow-card)]'
              : 'border-line bg-surface/75 hover:border-star-border'
          }`}
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent-border bg-surface text-accent">
              <MapPin className="h-4.5 w-4.5" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-base font-bold tracking-tight text-ink">
                  {homePlace.name}
                </span>
                <span className="rounded-full border border-accent-border bg-surface px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.09em] text-accent">
                  Origin
                </span>
              </div>
              <p className="font-mono text-[9.5px] uppercase tracking-[0.07em] text-muted tabular-nums">
                27.90°N, 78.09°E · Journey Starts Here
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[9.5px] uppercase tracking-[0.08em] text-star">
            <Navigation className="h-3 w-3" />
            <span>World Map</span>
          </span>
        </button>

        {/* Interactive Region Filter Strip (wraps cleanly on mobile — zero clipping!) */}
        <div
          role="group"
          aria-label="Filter wishlist destinations by region"
          className="flex flex-wrap items-center gap-1.5"
        >
          {REGION_FILTERS.map((region) => {
            const active = regionFilter === region;
            return (
              <button
                key={region}
                type="button"
                aria-pressed={active}
                onClick={() => setRegionFilter(region)}
                className={`shrink-0 rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.08em] transition-all duration-150 ${
                  active
                    ? 'border-ink bg-ink font-semibold text-bg'
                    : 'border-line bg-surface/65 text-muted hover:border-accent-border hover:text-ink'
                }`}
              >
                {region}
              </button>
            );
          })}
        </div>

        {/* Tactile Passport-Stamp Destination Chips (zero truncation!) */}
        <div className="flex flex-wrap gap-2">
          {wishlistPlaces.map((pl) => {
            const active = pl.id === selectedId;
            return (
              <motion.button
                key={pl.id}
                layout
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => focusPlace(pl)}
                className={`group inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-left transition-colors sm:gap-2 sm:px-3 sm:py-2 ${
                  active
                    ? 'border-accent bg-accent-soft text-ink shadow-[0_6px_18px_-10px_var(--accent-border)]'
                    : 'border-line bg-surface/75 text-muted hover:border-accent-border hover:text-ink'
                }`}
              >
                <span
                  className={`font-mono text-[9.5px] tabular-nums transition-colors ${
                    active ? 'font-semibold text-accent' : 'text-muted/80 group-hover:text-star'
                  }`}
                >
                  {pl.index}
                </span>
                <span className="font-display text-[12.5px] font-semibold tracking-tight whitespace-nowrap sm:text-[13.5px]">
                  {pl.name}
                </span>
                <MapPin
                  className={`h-3 w-3 shrink-0 transition-colors ${
                    active ? 'text-accent' : 'text-line-strong group-hover:text-accent'
                  }`}
                />
              </motion.button>
            );
          })}
        </div>

        {/* Selected Destination Boarding-Pass Detail Card */}
        <div
          style={{ boxShadow: 'var(--shadow-card)' }}
          className="relative overflow-hidden rounded-2xl border border-line-strong bg-surface/90 p-4 backdrop-blur-md sm:p-5"
        >
          {/* Subtle top route accent hairline */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-star via-accent to-transparent"
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={activePlace.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-3"
            >
              {/* Minimal Route Header: Aligarh → Destination */}
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.09em]">
                {activePlace.isMain ? (
                  <span className="inline-flex items-center gap-1.5 text-accent">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>Aligarh · Home</span>
                  </span>
                ) : (
                  <div className="flex min-w-0 flex-1 items-center gap-2">
                    <span className="shrink-0 font-semibold text-star">Aligarh</span>
                    <span className="h-[1px] flex-1 border-t border-dashed border-line-strong" />
                    <span className="truncate font-semibold text-accent">{activePlace.name}</span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.08em]">
                <span className="text-star">
                  {activePlace.continent} · {activePlace.vibe}
                </span>
                <span className="rounded-full border border-line bg-surface-soft px-2 py-0.5 text-muted tabular-nums">
                  {Math.abs(activePlace.lat).toFixed(2)}°{activePlace.lat >= 0 ? 'N' : 'S'},{' '}
                  {Math.abs(activePlace.lon).toFixed(2)}°{activePlace.lon >= 0 ? 'E' : 'W'}
                </span>
              </div>

              <p className="text-sm leading-[1.7] text-muted">{activePlace.note}</p>

              {/* Boarding-pass footer: Distance + Prev / Next / Random */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-line pt-3.5 font-mono text-[10px] uppercase tracking-[0.08em]">
                <span className="text-accent tabular-nums">
                  {activePlace.isMain
                    ? 'Where every journey begins'
                    : `${distFromHome.toLocaleString()} km away`}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => stepPlace(-1)}
                    aria-label="Previous destination"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-line-strong bg-surface-soft text-muted transition hover:border-accent hover:text-accent"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepPlace(1)}
                    aria-label="Next destination"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-line-strong bg-surface-soft text-muted transition hover:border-accent hover:text-accent"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={pickRandom}
                    className="inline-flex h-7 items-center gap-1 rounded-full border border-star-border bg-star-soft px-2.5 text-star transition hover:border-accent hover:text-accent"
                  >
                    <Shuffle className="h-3 w-3" />
                    <span>Surprise</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
