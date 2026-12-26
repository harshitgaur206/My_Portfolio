import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Globe2,
  Headphones,
  Mountain,
  Pause,
  Play,
} from 'lucide-react';
import { SectionLabel } from '../SectionLabel';
import {
  LightSolarSystemGL,
  type HoveredPlanetInfo,
} from './lightSolarSystemGL';

type LandingMode = 'trails' | 'spiral' | 'solar' | 'pan';

const PARTICLE_COUNT = 90000;

interface PlanetData {
  id: string;
  name: string;
  orbitR: number;
  size: number;
  speed: number;
  angle0: number;
  colorDark: string;
  colorLight: string;
  ring?: boolean;
  hasMoon?: boolean;
  distance: string;
  period: string;
  moons: string;
  fact: string;
  scatterX: number;
  scatterY: number;
}

const PLANETS: PlanetData[] = [
  {
    id: 'mercury',
    name: 'Mercury',
    orbitR: 0.22,
    size: 4.2,
    speed: 0.62,
    angle0: 0.8,
    colorDark: '#B8C2D8',
    colorLight: '#8E7A6A',
    distance: '0.39 AU',
    period: '88 days',
    moons: '0 moons',
    fact: 'Fastest planet around the Sun — one sunrise to the next lasts two whole Mercurian years.',
    scatterX: 0.14,
    scatterY: 0.2,
  },
  {
    id: 'venus',
    name: 'Venus',
    orbitR: 0.31,
    size: 6.2,
    speed: 0.44,
    angle0: 2.3,
    colorDark: '#E6C79C',
    colorLight: '#C98A4B',
    distance: '0.72 AU',
    period: '225 days',
    moons: '0 moons',
    fact: 'Spins backward so slowly that a single rotation takes longer than its orbit around the Sun.',
    scatterX: 0.26,
    scatterY: 0.78,
  },
  {
    id: 'earth',
    name: 'Earth',
    orbitR: 0.43,
    size: 6.8,
    speed: 0.33,
    angle0: 4.1,
    colorDark: '#3FB8C0',
    colorLight: '#3B6EA5',
    hasMoon: true,
    distance: '1.00 AU',
    period: '365 days',
    moons: '1 moon',
    fact: 'Home base — thin atmosphere, liquid oceans, rooftop stargazing, and lo-fi playlists.',
    scatterX: 0.12,
    scatterY: 0.56,
  },
  {
    id: 'mars',
    name: 'Mars',
    orbitR: 0.54,
    size: 5.2,
    speed: 0.25,
    angle0: 5.4,
    colorDark: '#E07A5F',
    colorLight: '#C2510E',
    distance: '1.52 AU',
    period: '687 days',
    moons: '2 moons',
    fact: 'Hosts Olympus Mons — a volcano nearly three times the height of Mount Everest.',
    scatterX: 0.46,
    scatterY: 0.14,
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    orbitR: 0.68,
    size: 11.2,
    speed: 0.16,
    angle0: 1.5,
    colorDark: '#D8B498',
    colorLight: '#A86E42',
    distance: '5.20 AU',
    period: '11.9 years',
    moons: '95 moons',
    fact: 'So massive that all the other planets in our solar system could fit inside it twice over.',
    scatterX: 0.44,
    scatterY: 0.86,
  },
  {
    id: 'saturn',
    name: 'Saturn',
    orbitR: 0.82,
    size: 9.2,
    speed: 0.115,
    angle0: 3.45,
    colorDark: '#E8D3A8',
    colorLight: '#B78A4F',
    ring: true,
    distance: '9.58 AU',
    period: '29.5 years',
    moons: '146 moons',
    fact: 'Its iconic icy rings stretch 282,000 km wide yet are often thinner than a two-story house.',
    scatterX: 0.88,
    scatterY: 0.18,
  },
  {
    id: 'uranus',
    name: 'Uranus',
    orbitR: 0.93,
    size: 6.8,
    speed: 0.085,
    angle0: 0.25,
    colorDark: '#8EE3EF',
    colorLight: '#4F8F99',
    distance: '19.2 AU',
    period: '84 years',
    moons: '28 moons',
    fact: 'Tilted 98° on its side — it essentially rolls around the Sun like a marble.',
    scatterX: 0.9,
    scatterY: 0.72,
  },
  {
    id: 'neptune',
    name: 'Neptune',
    orbitR: 1.03,
    size: 6.5,
    speed: 0.066,
    angle0: 4.85,
    colorDark: '#6A8BFF',
    colorLight: '#36549B',
    distance: '30.1 AU',
    period: '165 years',
    moons: '16 moons',
    fact: 'Discovered by pure math before a telescope ever spotted it — with supersonic winds.',
    scatterX: 0.72,
    scatterY: 0.9,
  },
];

const PAN_ORBS = [
  { homeX: -0.06, homeY: -0.14, scatterX: 0.14, scatterY: 0.22, r: 34, depth: 0.75, label: 'ANDROMEDA M31' },
  { homeX: 0.08, homeY: -0.02, scatterX: 0.78, scatterY: 0.2, r: 52, depth: 1.05, ring: true, label: 'RINGED GIANT' },
  { homeX: -0.02, homeY: 0.16, scatterX: 0.85, scatterY: 0.74, r: 40, depth: 0.85, label: 'ORION NEBULA' },
  { homeX: 0.12, homeY: -0.17, scatterX: 0.48, scatterY: 0.16, r: 28, depth: 1.25, label: 'PULSAR CORE' },
  { homeX: -0.12, homeY: 0.06, scatterX: 0.22, scatterY: 0.78, r: 26, depth: 0.65, label: 'DEEP FIELD' },
];

const VERTEX_SHADER_SRC = `
precision highp float;

attribute vec4 aData0; // x: radiusFrac (0..1), y: baseAngle, z: armOrSeed, w: zThickness (-1..1)
attribute vec4 aData1; // x: scatterX (0..1), y: scatterY (0..1), z: sizeSeed (0..1), w: colorSeed (0..1)

uniform vec2 uRes;
uniform float uDpr;
uniform float uTime;
uniform float uScatter;
uniform float uMode;       // 0 trails, 1 spiral, 2 solar, 3 pan
uniform vec2 uCenter;      // pixel anchor of concentrated right-side galaxy
uniform float uCompactR;   // pixel radius of compact galaxy
uniform vec2 uCamOffset;   // whole-frame cursor pan (px)
uniform vec2 uCamNorm;     // -1..1 cursor normalized
uniform float uRoll;       // whole-frame cursor roll (rad)
uniform float uStretch;    // spiral stretch (0..1)
uniform float uTwist;      // spiral twist (0..3.6)
uniform vec2 uMouse;       // pixel cursor
uniform float uMouseDown;  // 0 or 1
uniform mediump float uIsLight;    // 0 dark, 1 light (explicitly matched precision across VS & FS!)

varying float vColorMix;
varying float vAlpha;
varying float vIsSpark;

float sCurve(float t) {
  float c = clamp(t, 0.0, 1.0);
  return 0.5 * (1.0 + cos((1.0 - c) * 3.14159265));
}

void main() {
  float rFrac = max(0.0001, aData0.x);
  float baseAngle = aData0.y;
  float armIdx = aData0.z;
  float zOff = aData0.w;

  float scX = aData1.x;
  float scY = aData1.y;
  float szSeed = aData1.z;
  float colSeed = aData1.w;

  vec2 homePos = uCenter;
  float baseSize = (uIsLight > 0.5 ? 2.15 : 1.75) + szSeed * 2.55;
  float depth = 0.4 + colSeed * 0.9;
  float alpha = 0.48 + (1.0 - rFrac * 0.5) * 0.48;

  // Tilted opposite diagonal (bottom-left to top-right), responding fluidly to cursor
  float tiltY = clamp(0.62 + uCamNorm.y * 0.18, 0.38, 0.88);
  float rotPlane = -0.68 + uCamNorm.x * 0.24;
  float cosP = cos(rotPlane);
  float sinP = sin(rotPlane);
  float isMobile = step(uRes.x, 959.0);
  float cullLight = 0.0;
  float isSpark = 0.0;

  if (uMode < 0.5) {
    // MODE 0: Lush dense theme-toned spiral galaxy (opposite-tilted diagonal)
    //   86..99 (~14%): crisp small & medium ambient field stars across whole landing sky
    //    0..17 (~18%): central glowing vortex eye / interactive core cluster
    //   18..85 (~68%): 5 soft feathered spiral arms (rigid rotation so reforming ALWAYS matches!)
    float rNorm = pow(rFrac, 0.86);
    float spin = uTime * 0.22;
    float lightPick = fract(baseAngle * 97.31 + szSeed * 13.7 + colSeed * 41.1);

    if (armIdx >= 86.0) {
      homePos = vec2(scX * uRes.x, scY * uRes.y)
        + vec2(cos(uTime * 0.18 + baseAngle * 6.283), sin(uTime * 0.15 + colSeed * 6.283)) * 18.0
        + uCamOffset * (0.36 + colSeed * 0.56);
      if (uIsLight > 0.5) {
        // Light mode: crisp subtle paper stars (~28% kept, 1.0..2.4px + rare 3.4px hero dots)
        if (lightPick > 0.28) cullLight = 1.0;
        baseSize = 1.05 + szSeed * 1.45;
        if (szSeed > 0.92) {
          baseSize += 1.4;
          isSpark = 1.0;
        }
        alpha = 0.26 + szSeed * 0.36;
        vColorMix = colSeed > 0.7 ? 0.42 : 0.08;
      } else {
        // Dark mode: crisp small & medium background stars (desktop untouched; full visibility on mobile)
        baseSize = (1.6 + szSeed * 2.4) * mix(1.0, 0.9, isMobile);
        if (szSeed > 0.78) baseSize += 1.2 * mix(1.0, 0.9, isMobile);
        if (szSeed > 0.93) baseSize += 1.0 * mix(1.0, 0.9, isMobile);
        alpha = (0.62 + szSeed * 0.34) * mix(1.0, 0.92, isMobile);
        vColorMix = 0.12 + colSeed * 0.72;
      }
    } else if (armIdx < 18.0) {
      float corePos = pow(rFrac, 1.35);
      if (uIsLight > 0.5) {
        // Light mode: velvety deep-chocolate stippled particle core (~36% kept so paper breathes through!)
        if (lightPick > 0.36) cullLight = 1.0;
        float coreR = corePos * uCompactR * 0.34;
        float coreA = baseAngle * 6.2831853 + spin - corePos * 1.65;
        vec2 local = vec2(
          cos(coreA) * coreR * 1.06,
          sin(coreA) * coreR * tiltY + zOff * uCompactR * 0.048 * (1.0 - corePos * 0.5)
        );
        homePos = uCenter + vec2(local.x * cosP - local.y * sinP, local.x * sinP + local.y * cosP);
        baseSize = 1.05 + (1.0 - corePos) * 0.85 + szSeed * 0.95;
        if (szSeed > 0.94) {
          baseSize += 1.3;
          isSpark = 1.0;
        }
        alpha = 0.42 + (1.0 - corePos) * 0.44;
        vColorMix = clamp(corePos * 0.28, 0.0, 0.28);
      } else {
        float coreR = corePos * uCompactR * 0.34;
        float coreA = baseAngle * 6.2831853 + spin - corePos * 1.6;
        vec2 local = vec2(
          cos(coreA) * coreR * 1.06,
          sin(coreA) * coreR * tiltY + zOff * uCompactR * 0.055 * (1.0 - corePos * 0.55)
        );
        homePos = uCenter + vec2(local.x * cosP - local.y * sinP, local.x * sinP + local.y * cosP);
        baseSize = (2.3 + (1.0 - corePos) * 1.4 + szSeed * 2.2) * mix(1.0, 0.82, isMobile);
        if (szSeed > 0.94) baseSize += 2.6 * mix(1.0, 0.82, isMobile);
        alpha = (0.24 + (1.0 - corePos) * 0.34) * mix(1.0, 0.74, isMobile);
        vColorMix = clamp(corePos * 0.22, 0.0, 0.22);
      }
    } else {
      float bandIdx = floor(mod(armIdx - 18.0, 5.0)); // 5 spiral arms (subtle edge feather, crisp lanes!)
      float armBase = bandIdx * 1.256637; // 2*PI / 5
      float isBright = mod(bandIdx, 2.0) < 0.5 ? 1.0 : 0.0;

      float rArm = min(0.95, rNorm);
      float r = uCompactR * (0.14 + rArm * (isBright > 0.5 ? 1.22 : 1.08));
      float vortexTwist = log(1.0 + rArm * 6.6) * 3.35;

      float uBell = (baseAngle - 0.5) * 2.0; // -1..1
      float tight = sign(uBell) * pow(max(0.0001, abs(uBell)), uIsLight > 0.5 ? 2.25 : 1.72);
      float lightNarrow = uIsLight > 0.5 ? 0.62 : 1.0;
      float bandSpread = (uIsLight > 0.5 ? (0.18 + rArm * 0.36) : (0.21 + rArm * 0.4))
        * (isBright > 0.5 ? 0.92 : 1.08) * lightNarrow;
      // Spatial-only organic bend (preserves exact spiral silhouette across reforms)
      float swirlWobble = sin(rArm * 11.0 + bandIdx * 2.1) * 0.048
                        + sin(rArm * 23.0 - bandIdx * 1.3) * 0.018;
      float armAngle = armBase + vortexTwist + tight * bandSpread + swirlWobble + spin;

      float rr = r + zOff * (uCompactR * (uIsLight > 0.5 ? (0.018 + rArm * 0.055) : (0.024 + rArm * 0.068)) * lightNarrow);
      vec2 local = vec2(
        cos(armAngle) * rr * 1.05,
        sin(armAngle) * rr * tiltY + zOff * uCompactR * 0.028 * (1.0 - rArm * 0.35)
      );
      homePos = uCenter + vec2(local.x * cosP - local.y * sinP, local.x * sinP + local.y * cosP);

      float spineBoost = 1.0 - abs(uBell);
      if (uIsLight > 0.5) {
        // Light mode: pure crisp burnt-orange & amber stippled arms (~44% kept, clean paper lanes!)
        if (lightPick > 0.44) cullLight = 1.0;
        baseSize = mix(1.0, 2.05, pow(rArm, 0.95)) + szSeed * 1.1;
        if (szSeed > 0.93) {
          baseSize += 1.65;
          isSpark = 1.0;
        }
        alpha = (0.38 + spineBoost * 0.42) * (isBright > 0.5 ? 1.0 : 0.84) * (1.0 - smoothstep(0.62, 0.96, rArm));
        vColorMix = clamp(0.18 + rArm * 0.82 + (1.0 - spineBoost) * 0.08, 0.0, 1.0);
      } else {
        float radialGrow = mix(2.4, 5.4, pow(rArm, 1.05));
        baseSize = (radialGrow + szSeed * (2.4 + rArm * 3.6)) * mix(1.0, 0.84, isMobile);
        if (szSeed > 0.91) baseSize += 4.6 * mix(1.0, 0.84, isMobile);
        if (szSeed > 0.97) baseSize += 3.6 * mix(1.0, 0.84, isMobile);
        alpha = (0.34 + spineBoost * 0.4) * mix(1.0, 0.82, isMobile) * (isBright > 0.5 ? 1.0 : 0.85) * (1.0 - smoothstep(0.62, 0.96, rArm));
        vColorMix = clamp(0.18 + rArm * 0.8 + (1.0 - spineBoost) * 0.1, 0.0, 1.0);
      }
    }
  } else if (uMode < 1.5) {
    // MODE 1: Density Spiral (exact kjpluck concentric elliptical-orbit density wave!)
    float minR = 18.0;
    float ringIdx = floor(rFrac * 34.0) / 34.0;
    float r = minR + ringIdx * (uCompactR * 1.06 - minR);
    float major = r * (1.0 + uStretch);
    float minor = r;
    float normTwist = sCurve(1.0 - ringIdx);
    float ellAngle = normTwist * uTwist + rotPlane;
    float ca = cos(ellAngle);
    float sa = sin(ellAngle);
    float vel = 4.6 / sqrt(max(12.0, r));
    float theta = baseAngle * 6.283185 + uTime * vel * 0.82;

    float ex = major * cos(theta) * ca - minor * sin(theta) * sa;
    float ey = (major * cos(theta) * sa + minor * sin(theta) * ca) * (0.62 + uCamNorm.y * 0.18);
    homePos = uCenter + vec2(ex, ey) * 0.96;
    baseSize = (uIsLight > 0.5 ? 1.9 : 1.5) + szSeed * 1.85;
    alpha = 0.42 + (1.0 - ringIdx) * 0.52;
    vColorMix = clamp(ringIdx * 0.9 + colSeed * 0.25, 0.0, 1.0);
  } else if (uMode < 2.5) {
    // MODE 2: Solar Tour background asteroid belt & dense right-side star halo
    if (rFrac < 0.58) {
      float beltR = uCompactR * (0.48 + rFrac * 0.62);
      float a = baseAngle * 6.283185 + uTime * (0.14 + (1.0 - rFrac) * 0.18);
      homePos = uCenter + vec2(cos(a) * beltR, sin(a) * beltR * (0.46 + uCamNorm.y * 0.12));
      baseSize = (uIsLight > 0.5 ? 1.6 : 1.2) + szSeed * 1.55;
      alpha = 0.4 + szSeed * 0.42;
    } else {
      float haloR = uCompactR * (0.2 + pow(max(0.0001, abs(scX)), 0.9) * 1.7);
      float a = baseAngle * 6.283185 + uTime * 0.03;
      homePos = uCenter + vec2(cos(a) * haloR, sin(a) * haloR * 0.72 + zOff * 42.0);
      baseSize = (uIsLight > 0.5 ? 1.55 : 1.15) + szSeed * 2.0;
      alpha = 0.34 + szSeed * 0.48;
    }
    vColorMix = colSeed;
  } else {
    // MODE 3: Parallax Pan (dense cosmic dust cloud right-side drifting smoothly in depth)
    float rad = pow(max(0.0001, rFrac), 0.95) * uCompactR * 1.42;
    float a = baseAngle * 6.283185 + uTime * (0.04 + depth * 0.035);
    homePos = uCenter + vec2(cos(a) * rad, sin(a) * rad * 0.76 + zOff * 28.0) + uCamOffset * (depth * 0.68);
    baseSize = (uIsLight > 0.5 ? 1.75 : 1.25) + szSeed * 2.6;
    alpha = 0.36 + szSeed * 0.56;
    vColorMix = clamp(colSeed * 0.8 + rFrac * 0.25, 0.0, 1.0);
  }

  // Full-screen edge-to-edge scatter (zero blank strip on the right!) with gentle leftward mid-flight sweep
  vec2 scatterTarget = vec2(scX * uRes.x, scY * uRes.y)
    + vec2(cos(uTime * 0.22 + baseAngle * 6.283), sin(uTime * 0.19 + colSeed * 6.283)) * 26.0
    + uCamOffset * (0.3 + depth * 0.7);

  // Curved leftward swirl arc during mid-scatter (returns cleanly edge-to-edge at scatter = 1)
  float swirlArc = sin(uScatter * 3.14159265) * 110.0 * zOff;
  float leftSweep = -sin(uScatter * 3.14159265) * uRes.x * 0.08;
  vec2 pos = mix(homePos, scatterTarget, uScatter) + vec2(swirlArc + leftSweep, -swirlArc * 0.38);

  // Apply whole-universe frame cursor pan & subtle roll around viewport center
  vec2 mid = uRes * 0.5;
  vec2 rel = pos - mid;
  float cr = cos(uRoll);
  float sr = sin(uRoll);
  pos = mid + vec2(rel.x * cr - rel.y * sr, rel.x * sr + rel.y * cr) + uCamOffset * 0.78;

  // Interactive cursor gravity eddy (gentle repulsion/swirl on hover; clicking never warps or jumps the galaxy)
  vec2 toMouse = uMouse - pos;
  float distM = length(toMouse);
  if (distM < 190.0 && distM > 2.0) {
    float influence = (1.0 - distM / 190.0);
    vec2 tangent = vec2(-toMouse.y, toMouse.x) / distM;
    pos += tangent * influence * 14.0 - normalize(toMouse) * influence * 7.0;
  }

  // Gentle twinkle
  float tw = 0.62 + 0.38 * sin(uTime * (1.2 + szSeed * 2.8) + baseAngle * 31.4);
  alpha *= tw * mix(1.0, 0.82, uScatter) * (uIsLight > 0.5 ? 0.86 : 0.92);

  // Light mode feathered text protection zone (desktop only — on mobile text sits above the scene)
  if (uIsLight > 0.5 && isMobile < 0.5 && pos.y > uRes.y * 0.18 && pos.y < uRes.y * 0.78) {
    float textFade = smoothstep(0.28, 0.52, pos.x / uRes.x);
    alpha *= mix(0.08, 1.0, textFade);
  }

  vIsSpark = isSpark;

  // Clip culled light-mode particles outside viewport so the GPU skips their fragments completely
  if (cullLight > 0.5 || alpha <= 0.005) {
    gl_Position = vec4(2.0, 2.0, 0.0, 1.0);
    gl_PointSize = 0.0;
    vAlpha = 0.0;
    return;
  }

  // Map pixel coords to WebGL clip space (-1..1)
  vec2 clip = (pos / uRes) * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  float maxPt = uIsLight > 0.5 ? 3.8 * uDpr : 28.0;
  gl_PointSize = clamp(baseSize * uDpr * mix(1.0, 0.92, uScatter), uIsLight > 0.5 ? 1.1 : 2.2, maxPt);
  vAlpha = clamp(alpha, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER_SRC = `
precision mediump float;

uniform vec3 uColCore;
uniform vec3 uColMid;
uniform vec3 uColOuter;
uniform mediump float uIsLight;

varying float vColorMix;
varying float vAlpha;
varying float vIsSpark;

void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float d2 = dot(uv, uv);
  if (d2 > 0.25) discard;
  float d = sqrt(d2);

  if (uIsLight > 0.5) {
    // Light mode: razor-sharp ink stipple dots on cream paper (zero blur, zero mud!)
    vec3 col = mix(uColCore, uColMid, smoothstep(0.08, 0.44, vColorMix));
    col = mix(col, uColOuter, smoothstep(0.56, 0.96, vColorMix));
    if (vIsSpark > 0.5) {
      col = vec3(0.84, 0.42, 0.08);
    }
    float inkDot = 1.0 - smoothstep(0.36, 0.49, d);
    float a = clamp(inkDot * vAlpha, 0.0, 0.92);
    gl_FragColor = vec4(col, a);
  } else {
    vec3 col = mix(uColCore, uColMid, smoothstep(0.06, 0.44, vColorMix));
    col = mix(col, uColOuter, smoothstep(0.46, 0.96, vColorMix));
    // Dark mode: crisp pinpoint stars with tight controlled glow (softer white lift on crowded mobile!)
    float glow = exp(-d2 * 18.0);
    float core = 1.0 - smoothstep(0.0, 0.28, d);
    col = mix(col, vec3(0.96, 0.94, 0.90), core * 0.42);
    float a = clamp(glow * vAlpha * 0.58 + core * vAlpha * 0.5, 0.0, 0.86);
    gl_FragColor = vec4(col, a);
  }
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.warn('[UniverseLandingStage] Shader compile error:', gl.getShaderInfoLog(s));
    gl.deleteShader(s);
    return null;
  }
  return s;
}

function easeOutCubic(t: number) {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

function readThemeBgRgb(isLight: boolean): [number, number, number] {
  const fallback: [number, number, number] = isLight
    ? [250 / 255, 244 / 255, 237 / 255] // #FAF4ED
    : [7 / 255, 25 / 255, 26 / 255];    // #07191A
  if (typeof window === 'undefined') return fallback;
  const hex = getComputedStyle(document.documentElement)
    .getPropertyValue('--bg')
    .trim()
    .replace('#', '');
  if (/^[0-9a-f]{6}$/i.test(hex)) {
    const n = parseInt(hex, 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  return fallback;
}

/** Playful zero-gravity floating letters inspired by PP-Namias/Galaxy-Animation's enhance(). */
function FloatingMagicWord({ word }: { word: string }) {
  const [hovered, setHovered] = useState(false);

  const offsets = useMemo(
    () =>
      word.split('').map((_, idx) => ({
        rot: (idx % 2 === 0 ? -1 : 1) * (5 + ((idx * 7) % 10)),
        y: (idx % 2 === 0 ? -1 : 1) * (6 + ((idx * 5) % 9)),
        x: (idx - word.length / 2) * 3.5,
      })),
    [word]
  );

  return (
    <span
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      tabIndex={0}
      aria-label={word}
      className="inline-flex cursor-pointer flex-wrap focus-visible:outline-2 focus-visible:outline-accent"
    >
      {word.split('').map((ch, idx) => (
        <motion.span
          key={`${ch}-${idx}`}
          animate={
            hovered
              ? { y: offsets[idx].y, x: offsets[idx].x, rotate: offsets[idx].rot, scale: 1.08 }
              : { y: [0, idx % 2 === 0 ? -3 : 3, 0], x: 0, rotate: 0, scale: 1 }
          }
          transition={
            hovered
              ? { type: 'spring', stiffness: 300, damping: 16 }
              : { duration: 3.4 + idx * 0.28, repeat: Infinity, ease: 'easeInOut' }
          }
          className="inline-block bg-gradient-to-r from-accent via-star to-accent bg-[length:200%_auto] bg-clip-text text-transparent transition-[filter] duration-300"
          style={hovered ? { filter: 'drop-shadow(0 0 14px var(--accent-soft))' } : undefined}
        >
          {ch}
        </motion.span>
      ))}
    </span>
  );
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  alt: boolean;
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

export function UniverseLandingStage() {
  const scrollWrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const glCanvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);

  const [mode] = useState<LandingMode>('trails');
  const [isLightTheme, setIsLightTheme] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.documentElement.getAttribute('data-theme') === 'light' : false
  );
  const [hoveredPlanet, setHoveredPlanet] = useState<HoveredPlanetInfo | null>(null);
  const [sparkCount, setSparkCount] = useState(0);
  const [scatterPct, setScatterPct] = useState(0);
  const [spiralStretch] = useState(0.76);
  const [spiralTwist] = useState(1.9);
  const [spiralAuto] = useState(true);
  const [planetIdx, setPlanetIdx] = useState<number>(2);
  const [solarPaused, setSolarPaused] = useState(false);

  const stateRef = useRef({
    mode: 'trails' as LandingMode,
    spiralStretch: 0.76,
    spiralTwist: 1.9,
    spiralAuto: true,
    planetIdx: 2,
    solarPaused: false,
  });

  useEffect(() => {
    stateRef.current = { mode, spiralStretch, spiralTwist, spiralAuto, planetIdx, solarPaused };
  }, [mode, spiralStretch, spiralTwist, spiralAuto, planetIdx, solarPaused]);

  useEffect(() => {
    if (mode !== 'solar') return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea, select')) return;
      if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') {
        setPlanetIdx((i) => (i - 1 + PLANETS.length) % PLANETS.length);
      } else if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') {
        setPlanetIdx((i) => (i + 1) % PLANETS.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode]);

  useEffect(() => {
    const wrap = scrollWrapRef.current;
    const stage = stageRef.current;
    const glCanvas = glCanvasRef.current;
    const ovCanvas = overlayCanvasRef.current;
    if (!wrap || !stage || !glCanvas || !ovCanvas) return;

    const ovCtx = ovCanvas.getContext('2d');
    if (!ovCtx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let isLight = document.documentElement.getAttribute('data-theme') === 'light';
    let bgRgb = readThemeBgRgb(isLight);
    setIsLightTheme(isLight);
    let lastHoveredId: string | null = null;

    const themeObs = new MutationObserver(() => {
      isLight = document.documentElement.getAttribute('data-theme') === 'light';
      bgRgb = readThemeBgRgb(isLight);
      setIsLightTheme(isLight);
    });
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });

    // Pre-generate 24,000 GPU particle attributes once!
    const data0 = new Float32Array(PARTICLE_COUNT * 4);
    const data1 = new Float32Array(PARTICLE_COUNT * 4);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const o = i * 4;
      // rFrac, baseAngle, armBucket (0..99: 0-17 core, 18-69 2 major arms, 70-89 2 spur arms, 90-99 ambient stars), zThickness
      data0[o] = Math.random();
      data0[o + 1] = Math.random();
      data0[o + 2] = i % 100;
      data0[o + 3] = (Math.random() - 0.5) * 2.0;

      // scatterX, scatterY, sizeSeed, colorSeed
      data1[o] = -0.04 + Math.random() * 1.08;
      data1[o + 1] = -0.04 + Math.random() * 1.08;
      data1[o + 2] = Math.pow(Math.random(), 2.1);
      data1[o + 3] = Math.random();
    }

    // Opaque WebGL backbuffer cleared to --bg so additive/alpha blending is 100% identical across all browsers
    // (avoids premultipliedAlpha: false + SRC_ALPHA/ONE compositor mismatches between Chromium, Firefox, Safari).
    const gl =
      (glCanvas.getContext('webgl', {
        alpha: false,
        antialias: false,
        depth: true,
        stencil: false,
      }) as WebGLRenderingContext | null) ||
      (glCanvas.getContext('experimental-webgl', {
        alpha: false,
        depth: true,
      }) as WebGLRenderingContext | null);

    let program: WebGLProgram | null = null;
    let uniforms: Record<string, WebGLUniformLocation | null> = {};
    let buf0: WebGLBuffer | null = null;
    let buf1: WebGLBuffer | null = null;
    let loc0 = -1;
    let loc1 = -1;
    let lightSolarGL: LightSolarSystemGL | null = null;

    if (gl) {
      lightSolarGL = new LightSolarSystemGL(gl);
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
      if (vs && fs) {
        program = gl.createProgram();
        if (program) {
          gl.attachShader(program, vs);
          gl.attachShader(program, fs);
          gl.linkProgram(program);
          if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
            gl.useProgram(program);
            buf0 = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, buf0);
            gl.bufferData(gl.ARRAY_BUFFER, data0, gl.STATIC_DRAW);
            loc0 = gl.getAttribLocation(program, 'aData0');
            if (loc0 >= 0) {
              gl.enableVertexAttribArray(loc0);
              gl.vertexAttribPointer(loc0, 4, gl.FLOAT, false, 0, 0);
            }

            buf1 = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, buf1);
            gl.bufferData(gl.ARRAY_BUFFER, data1, gl.STATIC_DRAW);
            loc1 = gl.getAttribLocation(program, 'aData1');
            if (loc1 >= 0) {
              gl.enableVertexAttribArray(loc1);
              gl.vertexAttribPointer(loc1, 4, gl.FLOAT, false, 0, 0);
            }

            const names = [
              'uRes', 'uDpr', 'uTime', 'uScatter', 'uMode', 'uCenter', 'uCompactR',
              'uCamOffset', 'uCamNorm', 'uRoll', 'uStretch', 'uTwist', 'uMouse',
              'uMouseDown', 'uIsLight', 'uColCore', 'uColMid', 'uColOuter',
            ];
            for (const n of names) {
              uniforms[n] = gl.getUniformLocation(program, n);
            }
          } else {
            console.warn('[UniverseLandingStage] Program link error:', gl.getProgramInfoLog(program));
            gl.deleteProgram(program);
            program = null;
          }
        }
        gl.deleteShader(vs);
        gl.deleteShader(fs);
      }
    }

    let w = 0;
    let h = 0;
    let dpr = 1;
    let t = 0;
    let solarTime = 0;
    let lastNow = performance.now();
    let targetScrollP = 0;
    let scrollP = 0;
    let lastReportedPct = -1;

    const cam = {
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
      nx: 0,
      ny: 0,
      targetNx: 0,
      targetNy: 0,
      roll: 0,
      mouseX: 0,
      mouseY: 0,
      down: false,
    };

    let meteors: Meteor[] = [];
    let bursts: BurstParticle[] = [];
    let planetHitBoxes: { idx: number; id?: string; x: number; y: number; r: number }[] = [];
    let nextMeteor = 2.0;

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      w = Math.max(300, Math.round(rect.width));
      h = Math.max(480, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      glCanvas.width = Math.round(w * dpr);
      glCanvas.height = Math.round(h * dpr);
      glCanvas.style.width = `${w}px`;
      glCanvas.style.height = `${h}px`;
      if (gl) gl.viewport(0, 0, glCanvas.width, glCanvas.height);

      ovCanvas.width = Math.round(w * dpr);
      ovCanvas.height = Math.round(h * dpr);
      ovCanvas.style.width = `${w}px`;
      ovCanvas.style.height = `${h}px`;
      ovCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const updateScroll = () => {
      // Scatter strictly maps across the pinned landing runway height!
      const rect = wrap.getBoundingClientRect();
      const runway = Math.max(120, wrap.offsetHeight - stage.offsetHeight);
      const scrolled = Math.max(0, -rect.top);
      targetScrollP = Math.max(0, Math.min(1, scrolled / runway));
    };

    const spawnBurst = (x: number, y: number) => {
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
        const spd = 1.6 + Math.random() * 4.4;
        bursts.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: 1.4 + Math.random() * 2.2,
          life: 0,
          maxLife: 40 + Math.random() * 22,
          alt: i % 2 === 0,
        });
      }
      setSparkCount((n) => n + 1);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      cam.mouseX = e.clientX - rect.left;
      cam.mouseY = e.clientY - rect.top;
      cam.targetNx = (cam.mouseX / Math.max(1, w) - 0.5) * 2;
      cam.targetNy = (cam.mouseY / Math.max(1, h) - 0.5) * 2;
      cam.targetX = cam.targetNx * -145;
      cam.targetY = cam.targetNy * -95;
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, a, input, label, header, nav, [tabindex="0"]')) return;
      const rect = stage.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      cam.mouseX = px;
      cam.mouseY = py;
      cam.down = true;

      if (stateRef.current.mode === 'solar') {
        for (const box of planetHitBoxes) {
          if (Math.hypot(box.x - px, box.y - py) <= Math.max(18, box.r + 14)) {
            setPlanetIdx(box.idx);
            spawnBurst(box.x, box.y);
            return;
          }
        }
      }
      spawnBurst(px, py);
    };

    const onPointerUp = () => {
      cam.down = false;
    };

    const onPointerLeave = () => {
      cam.down = false;
      cam.targetNx = 0;
      cam.targetNy = 0;
      cam.targetX = 0;
      cam.targetY = 0;
    };

    resize();
    updateScroll();

    const ro = new ResizeObserver(() => {
      resize();
      updateScroll();
    });
    ro.observe(stage);

    window.addEventListener('scroll', updateScroll, { passive: true });
    stage.addEventListener('pointermove', onPointerMove, { passive: true });
    stage.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    stage.addEventListener('pointerleave', onPointerLeave);

    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    );
    io.observe(wrap);

    let rafId = 0;

    const render = (now: number) => {
      if (!visible || document.hidden) {
        if (!reduced) rafId = requestAnimationFrame(render);
        return;
      }

      const dt = Math.min(48, Math.max(4, now - lastNow));
      lastNow = now;
      if (!reduced) t += dt * 0.001;

      const st = stateRef.current;
      if (!reduced && !st.solarPaused) solarTime += dt * 0.001;

      scrollP += (targetScrollP - scrollP) * (reduced ? 1 : 0.068);
      const scatter = easeOutCubic(scrollP);

      const pct = Math.round(scatter * 100);
      if (Math.abs(pct - lastReportedPct) >= 2 || (pct === 0 && lastReportedPct !== 0) || (pct === 100 && lastReportedPct !== 100)) {
        lastReportedPct = pct;
        setScatterPct(pct);
      }

      // Smooth damped whole-universe cursor camera (responsive parallax frame shift)
      cam.nx += (cam.targetNx - cam.nx) * 0.08;
      cam.ny += (cam.targetNy - cam.ny) * 0.08;
      cam.x += (cam.targetX - cam.x) * 0.08;
      cam.y += (cam.targetY - cam.y) * 0.08;
      const targetRoll = cam.nx * -0.085 + cam.ny * 0.032;
      cam.roll += (targetRoll - cam.roll) * 0.075;

      // Galaxy positioned further right on desktop, cleanly below headline on mobile
      const baseCenterX = w >= 960 ? w * 0.77 : w * 0.5;
      const centerX = baseCenterX - scatter * w * 0.22;
      const centerY = w >= 960 ? h * 0.49 : h * 0.72;
      const compactR = Math.min(w * (w >= 960 ? 0.24 : 0.44), h * (w >= 960 ? 0.35 : 0.3));

      const modeNum = st.mode === 'trails' ? 0 : st.mode === 'spiral' ? 1 : st.mode === 'solar' ? 2 : 3;
      const liveStretch = st.spiralAuto
        ? 0.28 + 0.56 * (0.5 + 0.5 * Math.sin(t * 0.36))
        : st.spiralStretch;
      const liveTwist = st.spiralAuto
        ? 0.8 + 1.95 * (0.5 + 0.5 * Math.sin(t * 0.28 - 0.7))
        : st.spiralTwist;

      // In Light mode's default landing view, drop the galaxy completely and showcase the crisp Solar System!
      const showLightSolarHero = isLight && st.mode === 'trails';

      // ------------------------------------------------------------------
      // PASS 1: WebGL GPU particles (100K Light Ink-Dot Solar System OR 90K Dark Galaxy!)
      // ------------------------------------------------------------------
      planetHitBoxes = [];
      let lightHover: HoveredPlanetInfo | null = null;
      if (gl && showLightSolarHero && lightSolarGL) {
        const res = lightSolarGL.render({
          w,
          h,
          dpr,
          scatter,
          time: t,
          solarTime,
          mouseX: cam.mouseX,
          mouseY: cam.mouseY,
          camNx: cam.nx,
          camNy: cam.ny,
          camX: cam.x,
          camY: cam.y,
          bgRgb,
        });
        planetHitBoxes = res.hits;
        lightHover = res.hovered;
        const nextHoverId = lightHover?.id ?? null;
        if (nextHoverId !== lastHoveredId) {
          lastHoveredId = nextHoverId;
          setHoveredPlanet(lightHover);
        }
      } else if (gl && program) {
        if (lastHoveredId !== null) {
          lastHoveredId = null;
          setHoveredPlanet(null);
        }
        gl.disable(gl.DEPTH_TEST);
        gl.clearColor(bgRgb[0], bgRgb[1], bgRgb[2], 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.enable(gl.BLEND);
        if (isLight) {
          gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
        } else {
          gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ZERO, gl.ONE);
        }

        gl.useProgram(program);
        if (buf0 && loc0 >= 0) {
          gl.bindBuffer(gl.ARRAY_BUFFER, buf0);
          gl.enableVertexAttribArray(loc0);
          gl.vertexAttribPointer(loc0, 4, gl.FLOAT, false, 0, 0);
        }
        if (buf1 && loc1 >= 0) {
          gl.bindBuffer(gl.ARRAY_BUFFER, buf1);
          gl.enableVertexAttribArray(loc1);
          gl.vertexAttribPointer(loc1, 4, gl.FLOAT, false, 0, 0);
        }
        gl.uniform2f(uniforms.uRes, w, h);
        gl.uniform1f(uniforms.uDpr, dpr);
        gl.uniform1f(uniforms.uTime, t);
        gl.uniform1f(uniforms.uScatter, scatter);
        gl.uniform1f(uniforms.uMode, modeNum);
        gl.uniform2f(uniforms.uCenter, centerX, centerY);
        gl.uniform1f(uniforms.uCompactR, compactR);
        gl.uniform2f(uniforms.uCamOffset, cam.x, cam.y);
        gl.uniform2f(uniforms.uCamNorm, cam.nx, cam.ny);
        gl.uniform1f(uniforms.uRoll, cam.roll);
        gl.uniform1f(uniforms.uStretch, liveStretch);
        gl.uniform1f(uniforms.uTwist, liveTwist);
        gl.uniform2f(uniforms.uMouse, cam.mouseX, cam.mouseY);
        gl.uniform1f(uniforms.uMouseDown, cam.down ? 1 : 0);
        gl.uniform1f(uniforms.uIsLight, isLight ? 1 : 0);

        if (isLight) {
          gl.uniform3f(uniforms.uColCore, 0.23, 0.13, 0.082);  // Deep roasted brown core #3B2115
          gl.uniform3f(uniforms.uColMid, 0.76, 0.31, 0.059);   // Vibrant burnt orange arms #C2500F
          gl.uniform3f(uniforms.uColOuter, 0.87, 0.55, 0.28);  // Soft warm amber-tan outer specks #DE8C47
        } else {
          gl.uniform3f(uniforms.uColCore, 0.95, 0.84, 0.65);   // Warm gold-cream core #F2D6A6
          gl.uniform3f(uniforms.uColMid, 0.91, 0.53, 0.29);    // Luminous terracotta inner arms #E8864A
          gl.uniform3f(uniforms.uColOuter, 0.25, 0.72, 0.75);  // Electric teal outer rim #3FB8C0
        }

        gl.drawArrays(gl.POINTS, 0, PARTICLE_COUNT);
        if (loc0 >= 0) gl.disableVertexAttribArray(loc0);
        if (loc1 >= 0) gl.disableVertexAttribArray(loc1);
      } else if (gl) {
        // Keep opaque WebGL canvas matched to the theme background when falling back to Canvas 2D
        gl.disable(gl.DEPTH_TEST);
        gl.clearColor(bgRgb[0], bgRgb[1], bgRgb[2], 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }

      // ------------------------------------------------------------------
      // PASS 2: Crisp 2D overlay (Light Solar Hero + fallback + aura + planets + orbs + meteors + sparks)
      // ------------------------------------------------------------------
      ovCtx.clearRect(0, 0, w, h);

      // Guaranteed fallback: if WebGL is unavailable/disabled, draw theme-toned galaxy fast in Canvas 2D!
      if (!showLightSolarHero && (!gl || !program)) {
        const tiltY = Math.max(0.38, Math.min(0.88, 0.62 + cam.ny * 0.18));
        const rotPlane = -0.68 + cam.nx * 0.24;
        const cosP = Math.cos(rotPlane);
        const sinP = Math.sin(rotPlane);
        const cosR = Math.cos(cam.roll);
        const sinR = Math.sin(cam.roll);
        const midX = w * 0.5;
        const midY = h * 0.5;

        ovCtx.fillStyle = isLight ? 'rgba(42, 26, 18, 0.65)' : 'rgba(63, 184, 192, 0.78)';
        const stride = 4;
        for (let i = 0; i < PARTICLE_COUNT; i += stride) {
          const o = i * 4;
          const rFrac = Math.max(0.0001, data0[o]);
          const baseAngle = data0[o + 1];
          const armPick = data0[o + 2] % 5;
          const zOff = data0[o + 3];
          const rNorm = Math.pow(rFrac, 0.86);
          const r = compactR * (0.04 + rNorm * 1.24);
          const spreadRaw = (baseAngle - 0.5) * 2;
          const signedBell = Math.sign(spreadRaw) * Math.pow(Math.max(0.0001, Math.abs(spreadRaw)), 1.72);
          const spiralAngle =
            armPick * 1.256637 + Math.log(1 + rNorm * 6.6) * 3.35 + signedBell * (0.21 + rNorm * 0.4) + t * 0.22;
          const lx = Math.cos(spiralAngle) * r * 1.05;
          const ly = Math.sin(spiralAngle) * r * tiltY + zOff * compactR * 0.06 * (1 - rNorm * 0.35);
          const hx = centerX + (lx * cosP - ly * sinP);
          const hy = centerY + (lx * sinP + ly * cosP);
          const tx = data1[o] * w + cam.x * 0.6;
          const ty = data1[o + 1] * h + cam.y * 0.6;
          const swirlArc = Math.sin(scatter * Math.PI) * 110 * zOff;
          let px = hx + (tx - hx) * scatter + swirlArc;
          let py = hy + (ty - hy) * scatter - swirlArc * 0.45;
          const rx = px - midX;
          const ry = py - midY;
          px = midX + (rx * cosR - ry * sinR) + cam.x * 0.78;
          py = midY + (rx * sinR + ry * cosR) + cam.y * 0.78;
          const sz = rNorm < 0.25 ? 2.2 : 1.4;
          ovCtx.fillRect(px, py, sz, sz);
        }
      }

      const accentRgb = isLight ? '194, 80, 15' : '232, 134, 74';
      const starRgb = isLight ? '138, 106, 85' : '63, 184, 192';
      const inkRgb = isLight ? '42, 26, 18' : '228, 239, 236';

      // Apply exact matching whole-frame cursor pan + roll (skip roll on light solar so labels lock pixel-tight)
      ovCtx.save();
      if (!showLightSolarHero) {
        ovCtx.translate(w * 0.5 + cam.x * 0.78, h * 0.5 + cam.y * 0.78);
        ovCtx.rotate(cam.roll);
        ovCtx.translate(-w * 0.5, -h * 0.5);
      }

      // Subtle capped core glow in dark mode only — light mode is 100% pure crisp WebGL stipple dots!
      if (!isLight && (st.mode === 'trails' || st.mode === 'spiral')) {
        const aura = ovCtx.createRadialGradient(
          centerX,
          centerY,
          4,
          centerX,
          centerY,
          compactR * (1.22 + scatter * 0.9)
        );
        aura.addColorStop(0, `rgba(243, 230, 214, ${(0.09 * (1 - scatter * 0.65)).toFixed(3)})`);
        aura.addColorStop(0.28, `rgba(63, 184, 192, ${(0.075 * (1 - scatter * 0.65)).toFixed(3)})`);
        aura.addColorStop(0.65, `rgba(15, 58, 59, ${(0.04 * (1 - scatter * 0.65)).toFixed(3)})`);
        aura.addColorStop(1, 'rgba(0,0,0,0)');
        ovCtx.fillStyle = aura;
        ovCtx.fillRect(-160, -160, w + 320, h + 320);
      }

      // Faint guide orbits in Density Spiral mode (matching WebGL math)
      if (st.mode === 'spiral' && scatter < 0.72) {
        const tiltY = 0.62 + cam.ny * 0.18;
        const rotPlane = -0.28 + cam.nx * 0.18;
        const fade = 1 - scatter / 0.72;
        ovCtx.strokeStyle = `rgba(${accentRgb}, ${((isLight ? 0.06 : 0.085) * fade).toFixed(3)})`;
        ovCtx.lineWidth = 0.7;
        for (let ri = 0.18; ri <= 1.0; ri += 0.16) {
          const r = 18 + ri * (compactR * 1.04 - 18);
          const major = r * (1 + liveStretch);
          const minor = r;
          const normTwist = 0.5 * (1 + Math.cos(ri * Math.PI));
          const ea = normTwist * liveTwist + rotPlane;
          const ca = Math.cos(ea);
          const sa = Math.sin(ea);
          ovCtx.beginPath();
          for (let k = 0; k <= 40; k++) {
            const th = (k / 40) * Math.PI * 2;
            const gx = centerX + (major * Math.cos(th) * ca - minor * Math.sin(th) * sa) * 0.96;
            const gy = centerY + (major * Math.cos(th) * sa + minor * Math.sin(th) * ca) * tiltY * 0.96;
            if (k === 0) ovCtx.moveTo(gx, gy);
            else ovCtx.lineTo(gx, gy);
          }
          ovCtx.closePath();
          ovCtx.stroke();
        }
      }

      // Crisp readable "you are here" callout on Earth + 5 small orange crosses + orange hover ring
      if (showLightSolarHero) {
        const crossPts = [
          [0.54, 0.14],
          [0.93, 0.16],
          [0.94, 0.76],
          [0.58, 0.82],
          [0.84, 0.86],
        ];
        ovCtx.strokeStyle = `rgba(194, 80, 15, ${(0.68 * (1 - scatter * 0.6)).toFixed(3)})`;
        ovCtx.lineWidth = 1.05;
        for (const [fx, fy] of crossPts) {
          const sx = fx * w + cam.x * 0.28;
          const sy = fy * h + cam.y * 0.28;
          const len = 4.2 + Math.sin(t * 1.9 + fx * 14) * 0.6;
          ovCtx.beginPath();
          ovCtx.moveTo(sx - len, sy);
          ovCtx.lineTo(sx + len, sy);
          ovCtx.moveTo(sx, sy - len);
          ovCtx.lineTo(sx, sy + len);
          ovCtx.stroke();
        }

        const earthHit = planetHitBoxes.find((b) => b.id === 'earth');
        if (earthHit && scatter < 0.45) {
          const ex = earthHit.x;
          const ey = earthHit.y;
          const fadeEarth = 1 - scatter / 0.45;
          ovCtx.save();
          ovCtx.globalAlpha = fadeEarth;
          ovCtx.font = '600 11.5px "JetBrains Mono", monospace';
          const lbl = 'you are here';
          const tw = ovCtx.measureText(lbl).width;

          // Flip leader line side cleanly if Earth orbits near the right or bottom edge
          const flipLeft = ex + earthHit.r + tw + 44 > w;
          const flipUp = ey + earthHit.r + 34 > h;
          const dirX = flipLeft ? -1 : 1;
          const dirY = flipUp ? -1 : 1;

          // Anchor strictly on Earth's outer rim so the line never cuts across Earth's dots
          const anchorDist = earthHit.r + 2;
          const ax = ex + dirX * anchorDist * 0.707;
          const ay = ey + dirY * anchorDist * 0.707;
          const kx = ex + dirX * (earthHit.r + 14);
          const ky = ey + dirY * (earthHit.r + 14);
          const shelfX = kx + dirX * 14;

          ovCtx.strokeStyle = '#2A1A12';
          ovCtx.lineWidth = 1.15;
          ovCtx.lineCap = 'round';
          ovCtx.lineJoin = 'round';
          ovCtx.beginPath();
          ovCtx.moveTo(ax, ay);
          ovCtx.lineTo(kx, ky);
          ovCtx.lineTo(shelfX, ky);
          ovCtx.stroke();

          // Tiny crisp anchor dot at Earth's rim
          ovCtx.fillStyle = '#C2500F';
          ovCtx.beginPath();
          ovCtx.arc(ax, ay, 2.3, 0, Math.PI * 2);
          ovCtx.fill();

          const rawTx = flipLeft ? shelfX - tw - 6 : shelfX + 6;
          const tx = Math.max(16, Math.min(w - tw - 16, rawTx));
          const ty = Math.max(24, Math.min(h - 16, ky + 4));
          ovCtx.fillStyle = 'rgba(250, 244, 237, 0.92)';
          ovCtx.fillRect(tx - 4, ty - 11.5, tw + 8, 16);
          ovCtx.fillStyle = '#2A1A12';
          ovCtx.fillText(lbl, tx, ty);
          ovCtx.restore();
        }

        if (lightHover && lightHover.id !== 'sun') {
          const hit = planetHitBoxes.find((b) => b.id === lightHover!.id);
          if (hit) {
            ovCtx.strokeStyle = 'rgba(194, 80, 15, 0.75)';
            ovCtx.lineWidth = 1.15;
            ovCtx.setLineDash([3, 3]);
            ovCtx.beginPath();
            ovCtx.arc(hit.x, hit.y, hit.r + 7, 0, Math.PI * 2);
            ovCtx.stroke();
            ovCtx.setLineDash([]);
          }
        }
      }

      // Solar Tour Sun + 8 clickable planets + Moon + Rings (Dark mode & Solar dock tab)
      if (!showLightSolarHero && st.mode === 'solar') {
        const sysR = Math.min(w * (w >= 960 ? 0.27 : 0.44), h * 0.39) * (1 + scatter * 0.72);
        const tilt = 0.46 + cam.ny * 0.14;

        const sunHalo = ovCtx.createRadialGradient(centerX, centerY, 4, centerX, centerY, sysR * 0.3);
        sunHalo.addColorStop(0, isLight ? '#FFB703' : '#FFF7D6');
        sunHalo.addColorStop(0.24, isLight ? 'rgba(235, 118, 22, 0.72)' : 'rgba(255, 198, 102, 0.68)');
        sunHalo.addColorStop(0.55, `rgba(${starRgb}, ${isLight ? 0.14 : 0.2})`);
        sunHalo.addColorStop(1, 'rgba(0,0,0,0)');
        ovCtx.fillStyle = sunHalo;
        ovCtx.beginPath();
        ovCtx.arc(centerX, centerY, sysR * 0.3, 0, Math.PI * 2);
        ovCtx.fill();

        ovCtx.fillStyle = isLight ? '#EA7317' : '#FFE39E';
        ovCtx.beginPath();
        ovCtx.arc(centerX, centerY, 17 * (1 - scatter * 0.25), 0, Math.PI * 2);
        ovCtx.fill();

        const list = PLANETS.map((pl, idx) => {
          const rx = pl.orbitR * sysR;
          const ry = rx * tilt;
          const a = pl.angle0 + solarTime * pl.speed * 0.6;
          const ox = centerX + Math.cos(a) * rx;
          const oy = centerY + Math.sin(a) * ry;
          const px = ox + (pl.scatterX * w - ox) * scatter;
          const py = oy + (pl.scatterY * h - oy) * scatter;
          const active = idx === st.planetIdx;

          if (scatter < 0.75) {
            ovCtx.strokeStyle = active
              ? `rgba(${accentRgb}, ${(0.72 * (1 - scatter)).toFixed(3)})`
              : `rgba(${inkRgb}, ${((isLight ? 0.14 : 0.15) * (1 - scatter)).toFixed(3)})`;
            ovCtx.lineWidth = active ? 1.5 : 0.85;
            ovCtx.beginPath();
            ovCtx.ellipse(centerX, centerY, rx, ry, 0, 0, Math.PI * 2);
            ovCtx.stroke();
          }
          return { pl, idx, px, py, z: Math.sin(a), active };
        }).sort((a, b) => a.z - b.z);

        for (const item of list) {
          const { pl, idx, px, py, active } = item;
          planetHitBoxes.push({ idx, x: px + cam.x * 0.52, y: py + cam.y * 0.52, r: pl.size });

          if (active && scatter < 0.7) {
            ovCtx.strokeStyle = `rgba(${starRgb}, ${(0.9 * (1 - scatter)).toFixed(3)})`;
            ovCtx.lineWidth = 1.4;
            ovCtx.beginPath();
            ovCtx.arc(px, py, pl.size + 8 + Math.sin(t * 4) * 2, 0, Math.PI * 2);
            ovCtx.stroke();
          }

          if (pl.ring) {
            ovCtx.save();
            ovCtx.translate(px, py);
            ovCtx.rotate(-0.28 + cam.nx * 0.12);
            ovCtx.strokeStyle = isLight ? 'rgba(138, 74, 28, 0.7)' : 'rgba(232, 211, 168, 0.82)';
            ovCtx.lineWidth = 2.6;
            ovCtx.beginPath();
            ovCtx.ellipse(0, 0, pl.size * 2.1, pl.size * 0.62, 0, 0, Math.PI * 2);
            ovCtx.stroke();
            ovCtx.restore();
          }

          ovCtx.fillStyle = isLight ? pl.colorLight : pl.colorDark;
          ovCtx.beginPath();
          ovCtx.arc(px, py, pl.size, 0, Math.PI * 2);
          ovCtx.fill();

          ovCtx.fillStyle = 'rgba(255,255,255,0.34)';
          ovCtx.beginPath();
          ovCtx.arc(px - pl.size * 0.28, py - pl.size * 0.28, pl.size * 0.35, 0, Math.PI * 2);
          ovCtx.fill();

          if (pl.hasMoon) {
            const ma = t * 2.2;
            ovCtx.fillStyle = isLight ? '#6E5444' : '#DCE3F5';
            ovCtx.beginPath();
            ovCtx.arc(px + Math.cos(ma) * (pl.size + 7.5), py + Math.sin(ma) * (pl.size + 4), 2, 0, Math.PI * 2);
            ovCtx.fill();
          }

          ovCtx.font = active ? '600 10.5px "JetBrains Mono", monospace' : '500 9px "JetBrains Mono", monospace';
          ovCtx.fillStyle = active ? `rgba(${starRgb}, 1)` : `rgba(${inkRgb}, ${isLight ? 0.68 : 0.66})`;
          ovCtx.fillText(pl.name.toUpperCase(), px + pl.size + 7, py + 3);
        }
      }

      // Parallax Pan floating nebula orb frames
      if (st.mode === 'pan') {
        const orbs = PAN_ORBS.map((orb, i) => {
          const hx = centerX + orb.homeX * w + Math.sin(t * 0.32 + i) * 9;
          const hy = centerY + orb.homeY * h + Math.cos(t * 0.28 + i) * 7;
          const tx = orb.scatterX * w + cam.x * orb.depth * 0.55;
          const ty = orb.scatterY * h + cam.y * orb.depth * 0.55;
          return { orb, ox: hx + (tx - hx) * scatter, oy: hy + (ty - hy) * scatter };
        });

        ovCtx.strokeStyle = `rgba(${accentRgb}, ${(isLight ? 0.14 : 0.2).toFixed(3)})`;
        ovCtx.lineWidth = 0.85;
        for (let i = 0; i < orbs.length - 1; i++) {
          ovCtx.beginPath();
          ovCtx.moveTo(orbs[i].ox, orbs[i].oy);
          ovCtx.lineTo(orbs[i + 1].ox, orbs[i + 1].oy);
          ovCtx.stroke();
        }

        for (const { orb, ox, oy } of orbs) {
          const rgb = orb.ring ? starRgb : accentRgb;
          ovCtx.strokeStyle = `rgba(${rgb}, ${(isLight ? 0.36 : 0.48).toFixed(3)})`;
          ovCtx.lineWidth = 1.15;
          ovCtx.beginPath();
          ovCtx.arc(ox, oy, orb.r, 0, Math.PI * 2);
          ovCtx.stroke();
          if (orb.ring) {
            ovCtx.save();
            ovCtx.translate(ox, oy);
            ovCtx.rotate(-0.24 + cam.nx * 0.12);
            ovCtx.strokeStyle = `rgba(${accentRgb}, 0.58)`;
            ovCtx.lineWidth = 1.8;
            ovCtx.beginPath();
            ovCtx.ellipse(0, 0, orb.r * 1.45, orb.r * 0.36, 0, 0, Math.PI * 2);
            ovCtx.stroke();
            ovCtx.restore();
          }
          ovCtx.font = '500 9px "JetBrains Mono", monospace';
          ovCtx.fillStyle = `rgba(${inkRgb}, ${isLight ? 0.68 : 0.78})`;
          ovCtx.textAlign = 'center';
          ovCtx.fillText(orb.label, ox, oy + orb.r + 14);
          ovCtx.textAlign = 'left';
        }
      }

      ovCtx.restore();

      // Crisp 4-point cross-sparkle background anchor stars (kept clean off Light Solar Hero)
      if (!showLightSolarHero) {
        const heroBgStars = [
          [0.12, 0.18, 5.2, 0.0], [0.44, 0.22, 5.8, 2.4],
          [0.18, 0.74, 4.8, 0.8], [0.88, 0.16, 5.2, 2.2],
          [0.92, 0.74, 5.5, 0.5], [0.62, 0.84, 4.5, 2.9],
        ];
        for (const [fx, fy, sz, ph] of heroBgStars) {
          const sx = fx * w + cam.x * 0.34;
          const sy = fy * h + cam.y * 0.34;
          const tw = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(t * 2.1 + ph));
          const len = sz * (0.85 + tw * 0.45);
          ovCtx.strokeStyle = `rgba(${accentRgb}, ${(tw * (isLight ? 0.55 : 0.78)).toFixed(3)})`;
          ovCtx.lineWidth = 1.1;
          ovCtx.beginPath();
          ovCtx.moveTo(sx - len, sy);
          ovCtx.lineTo(sx + len, sy);
          ovCtx.moveTo(sx, sy - len);
          ovCtx.lineTo(sx, sy + len);
          ovCtx.stroke();

          ovCtx.fillStyle = `rgba(${starRgb}, ${(tw * (isLight ? 0.85 : 0.96)).toFixed(3)})`;
          ovCtx.beginPath();
          ovCtx.arc(sx, sy, 1.8, 0, Math.PI * 2);
          ovCtx.fill();
        }
      }

      // Vivid frequent shooting stars streaking across the sky (skipped on Light Solar Hero for crisp paper look)
      if (showLightSolarHero) meteors = [];
      if (!showLightSolarHero && !reduced && t >= nextMeteor) {
        const burstCount = Math.random() < 0.32 ? 2 : 1;
        for (let b = 0; b < burstCount; b++) {
          const ang = 0.34 + Math.random() * 0.34;
          const spd = 9.5 + Math.random() * 6.0;
          meteors.push({
            x: Math.random() * w * 0.82 - 40,
            y: Math.random() * h * 0.48 - 30,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            len: 135 + Math.random() * 95,
            life: 0,
            maxLife: 42 + Math.random() * 20,
          });
        }
        nextMeteor = t + 0.65 + Math.random() * 1.1;
      }

      const aliveMeteors: Meteor[] = [];
      for (const m of meteors) {
        m.x += m.vx * (dt / 16.6);
        m.y += m.vy * (dt / 16.6);
        m.life += 1;
        const p = m.life / m.maxLife;
        if (p < 1) {
          const alpha = p < 0.16 ? p / 0.16 : 1 - (p - 0.16) / 0.84;
          const mag = Math.hypot(m.vx, m.vy);
          const tx = m.x - (m.vx / mag) * m.len;
          const ty = m.y - (m.vy / mag) * m.len;
          const grad = ovCtx.createLinearGradient(m.x, m.y, tx, ty);
          grad.addColorStop(0, isLight ? `rgba(194, 80, 15, ${(alpha * 0.96).toFixed(3)})` : `rgba(255, 255, 255, ${(alpha * 0.98).toFixed(3)})`);
          grad.addColorStop(0.28, isLight ? `rgba(194, 80, 15, ${(alpha * 0.45).toFixed(3)})` : `rgba(${starRgb}, ${(alpha * 0.78).toFixed(3)})`);
          grad.addColorStop(0.62, isLight ? `rgba(138, 106, 85, ${(alpha * 0.14).toFixed(3)})` : `rgba(${accentRgb}, ${(alpha * 0.34).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ovCtx.strokeStyle = grad;
          ovCtx.lineWidth = isLight ? 1.3 : 2.6 + alpha * 1.1;
          ovCtx.lineCap = 'round';
          ovCtx.beginPath();
          ovCtx.moveTo(m.x, m.y);
          ovCtx.lineTo(tx, ty);
          ovCtx.stroke();

          // Blazing starhead + delicate cross flare
          ovCtx.fillStyle = isLight
            ? `rgba(194, 81, 14, ${(alpha * 0.95).toFixed(3)})`
            : `rgba(255, 252, 244, ${(alpha * 0.98).toFixed(3)})`;
          ovCtx.beginPath();
          ovCtx.arc(m.x, m.y, 2.8, 0, Math.PI * 2);
          ovCtx.fill();

          const fLen = 7.5 * alpha;
          ovCtx.strokeStyle = `rgba(${starRgb}, ${(alpha * 0.7).toFixed(3)})`;
          ovCtx.lineWidth = 1.2;
          ovCtx.beginPath();
          ovCtx.moveTo(m.x - fLen, m.y);
          ovCtx.lineTo(m.x + fLen, m.y);
          ovCtx.moveTo(m.x, m.y - fLen);
          ovCtx.lineTo(m.x, m.y + fLen);
          ovCtx.stroke();

          aliveMeteors.push(m);
        }
      }
      meteors = aliveMeteors;

      const aliveBursts: BurstParticle[] = [];
      for (const b of bursts) {
        b.x += b.vx;
        b.y += b.vy;
        b.vx *= 0.955;
        b.vy *= 0.955;
        b.life += 1;
        const p = b.life / b.maxLife;
        if (p < 1) {
          ovCtx.fillStyle = `rgba(${b.alt ? starRgb : accentRgb}, ${(1 - p).toFixed(3)})`;
          ovCtx.beginPath();
          ovCtx.arc(b.x, b.y, b.size * (1 - p * 0.4), 0, Math.PI * 2);
          ovCtx.fill();
          aliveBursts.push(b);
        }
      }
      bursts = aliveBursts;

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
      window.removeEventListener('scroll', updateScroll);
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      stage.removeEventListener('pointerleave', onPointerLeave);
      if (gl) {
        lightSolarGL?.destroy();
        if (buf0) gl.deleteBuffer(buf0);
        if (buf1) gl.deleteBuffer(buf1);
        if (program) gl.deleteProgram(program);
      }
    };
  }, []);

  const activePlanet = PLANETS[planetIdx] ?? PLANETS[2];

  return (
    /* Tall scroll runway: pins landing stage while 24,000 particles scatter cleanly ONLY on the landing page! */
    <div
      ref={scrollWrapRef}
      className="relative h-[155svh] border-b border-line bg-bg md:h-[185vh]"
    >
      <section
        ref={stageRef}
        className="sticky top-0 flex h-[100svh] flex-col justify-between overflow-hidden bg-bg pt-[74px] pb-8 md:pt-24 md:pb-16"
      >
        {/* GPU WebGL 24,000-Particle Universe Canvas (strictly confined to landing stage!) */}
        <canvas
          ref={glCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
        />
        {/* Lightweight 2D Overlay Canvas (planets, guide rings, nebula orbs, meteors, click bursts) */}
        <canvas
          ref={overlayCanvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] h-full w-full"
        />

        {/* Light-theme ink-dot planet hover info pill */}
        <AnimatePresence>
          {isLightTheme && mode === 'trails' && hoveredPlanet && (
            <motion.div
              key={hoveredPlanet.id}
              initial={{ opacity: 0, y: 6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.96 }}
              transition={{ duration: 0.16 }}
              style={{
                left: Math.min(
                  Math.max(88, hoveredPlanet.x),
                  typeof window !== 'undefined' ? window.innerWidth - 96 : hoveredPlanet.x
                ),
                top: Math.max(78, hoveredPlanet.y - 44),
              }}
              className="pointer-events-none absolute z-30 -translate-x-1/2 rounded-xl border border-line-strong bg-surface/95 px-3 py-2 shadow-md backdrop-blur-sm"
            >
              <p className="font-display text-xs font-bold text-ink">
                {hoveredPlanet.name}
                {hoveredPlanet.note && (
                  <span className="ml-2 rounded-full bg-accent-soft px-1.5 py-0.5 font-mono text-[8.5px] font-medium uppercase tracking-[0.06em] text-accent">
                    {hoveredPlanet.note}
                  </span>
                )}
              </p>
              <p className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.06em] text-muted">
                <span className="text-accent">{hoveredPlanet.distance}</span> · {hoveredPlanet.period}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Soft bottom transition fade into next section */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-20 bg-gradient-to-t from-bg to-transparent"
        />

        {/* Hero Foreground */}
        <div className="container-star relative z-10 flex flex-1 items-start pt-5 sm:pt-8 lg:items-center lg:py-4">
          <div className="grid w-full items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="mb-5 inline-flex flex-wrap items-center gap-2 rounded-full border border-accent-border/80 bg-surface/75 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.11em] text-accent backdrop-blur-md"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-star motion-safe:animate-pulse" />
                <span>{isLightTheme && mode === 'trails' ? 'Live Solar System' : 'Live Cosmic Sky'}</span>
                {!(isLightTheme && mode === 'trails') && sparkCount > 0 && (
                  <span className="rounded-full bg-star-soft px-2 py-0.5 text-star tabular-nums">
                    {sparkCount} {sparkCount === 1 ? 'spark' : 'sparks'}
                  </span>
                )}
                {scatterPct > 0 && (
                  <span className="rounded-full bg-accent-soft px-2 py-0.5 text-accent tabular-nums">
                    Scatter {scatterPct}%
                  </span>
                )}
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              >
                <SectionLabel index="00" label="Life Apart From Work" />
                <h1 className="font-display text-[2.35rem] font-bold leading-[1.03] tracking-tight text-ink sm:text-6xl lg:text-[66px]">
                  Curiosity is my
                  <br />
                  <FloatingMagicWord word="universe." />
                </h1>
                <p className="mt-4 max-w-md text-[15px] leading-[1.68] text-muted sm:mt-5 sm:text-[17px] sm:leading-[1.72]">
                  <span className="sm:hidden">
                    Tap or drag to ripple the sky, then scroll down to explore.
                  </span>
                  <span className="hidden sm:inline">
                    {isLightTheme && mode === 'trails'
                      ? 'Move your cursor to ripple the dots, and hover a planet to meet it.'
                      : 'Move your cursor to steer the whole universe frame, then scroll down to watch the stars scatter across the landing sky.'}
                  </span>
                </p>
              </motion.div>

              {/* Quick Section Jump Pills — crisp single row */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.16 }}
                className="mt-7 flex flex-wrap items-center gap-1.5"
              >
                {[
                  { href: '#globe', label: 'Globe', icon: Globe2 },
                  { href: '#ladakh', label: 'Ladakh Ride', icon: Mountain },
                  { href: '#blogs', label: 'Notes', icon: BookOpen },
                  { href: '#music', label: 'Music', icon: Headphones },
                ].map(({ href, label, icon: Icon }) => (
                  <motion.a
                    key={href}
                    href={href}
                    whileHover={{ y: -2, scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line-strong bg-surface/75 px-3 py-1.5 font-mono text-[10px] whitespace-nowrap uppercase tracking-[0.07em] text-ink backdrop-blur-md transition hover:border-accent hover:text-accent"
                  >
                    <Icon className="h-3 w-3 text-accent" />
                    <span>{label}</span>
                  </motion.a>
                ))}
              </motion.div>
            </div>

            {/* Right side stays COMPLETELY open for the concentrated 24,000-star galaxy! */}
            <div className="flex items-end justify-end lg:col-span-6">
              <AnimatePresence mode="wait">
                {mode === 'solar' && (
                  <motion.div
                    key={activePlanet.id}
                    initial={{ opacity: 0, y: 14, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.96 }}
                    transition={{ duration: 0.25 }}
                    className="w-full max-w-xs rounded-2xl border border-accent-border/70 bg-surface/82 p-4 backdrop-blur-md lg:mt-56"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-star">
                        {activePlanet.distance} · {activePlanet.moons}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setPlanetIdx((i) => (i - 1 + PLANETS.length) % PLANETS.length)}
                          aria-label="Previous planet"
                          className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-line bg-surface-soft text-ink hover:border-accent hover:text-accent"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setSolarPaused((p) => !p)}
                          aria-label={solarPaused ? 'Resume orbits' : 'Pause orbits'}
                          className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-line bg-surface-soft text-ink hover:border-accent hover:text-accent"
                        >
                          {solarPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => setPlanetIdx((i) => (i + 1) % PLANETS.length)}
                          aria-label="Next planet"
                          className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-line bg-surface-soft text-ink hover:border-accent hover:text-accent"
                        >
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <h2 className="mt-1.5 font-display text-xl font-bold text-ink">
                      {activePlanet.name}{' '}
                      <span className="font-mono text-[10px] font-normal text-accent">
                        / {activePlanet.period}
                      </span>
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-muted">{activePlanet.fact}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

      </section>
    </div>
  );
}
