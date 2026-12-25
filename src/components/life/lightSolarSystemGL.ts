export const LIGHT_SOLAR_PARTICLE_COUNT = 26_500;

export interface SolarSystemPlanetHit {
  idx: number;
  id: string;
  x: number;
  y: number;
  r: number;
}

export interface HoveredPlanetInfo {
  id: string;
  name: string;
  distance: string;
  period: string;
  note?: string;
  x: number;
  y: number;
}

interface PlanetDef {
  id: string;
  idx: number;
  name: string;
  distance: string;
  period: string;
  note?: string;
  orbitFrac: number;
  r: number;
  sphereDots: number;
  orbitDots: number;
  speed: number;
  // Real J2000 mean ecliptic longitude (deg at 2000-01-01 12:00 UTC) & mean motion (deg/day)
  L0: number;
  n: number;
  ringDots?: number;
  ringInner?: number;
  ringOuter?: number;
  ringTilt?: number;
  ringRot?: number;
  hasMoon?: boolean;
  moonDots?: number;
  scatterX: number;
  scatterY: number;
}

// Exaggerated harmonious proportions: Jupiter ~1.9x Earth, Saturn ~1.6x, Uranus/Neptune ~1.15x, Venus/Earth ~1x, Mars ~0.7x, Mercury ~0.5x
// ONLY Saturn has rings!
export const SOLAR_PLANET_DEFS: PlanetDef[] = [
  { id: 'mercury', idx: 0, name: 'Mercury', distance: '0.39 AU', period: '88 days', orbitFrac: 0.28, r: 8.2, sphereDots: 520, orbitDots: 130, speed: 0.24, L0: 252.25, n: 4.09233445, scatterX: 0.14, scatterY: 0.2 },
  { id: 'venus', idx: 1, name: 'Venus', distance: '0.72 AU', period: '225 days', orbitFrac: 0.38, r: 14.5, sphereDots: 1020, orbitDots: 160, speed: 0.17, L0: 181.98, n: 1.60213034, scatterX: 0.26, scatterY: 0.78 },
  { id: 'earth', idx: 2, name: 'Earth', distance: '1.00 AU', period: '365 days', note: 'you are here', orbitFrac: 0.49, r: 16.0, sphereDots: 1700, orbitDots: 195, speed: 0.12, L0: 100.46, n: 0.98560911, hasMoon: true, moonDots: 140, scatterX: 0.12, scatterY: 0.56 },
  { id: 'mars', idx: 3, name: 'Mars', distance: '1.52 AU', period: '687 days', orbitFrac: 0.6, r: 11.2, sphereDots: 740, orbitDots: 225, speed: 0.095, L0: 355.45, n: 0.52403295, scatterX: 0.46, scatterY: 0.14 },
  { id: 'jupiter', idx: 4, name: 'Jupiter', distance: '5.20 AU', period: '11.9 years', orbitFrac: 0.75, r: 30.5, sphereDots: 3700, orbitDots: 270, speed: 0.052, L0: 34.4, n: 0.08309121, scatterX: 0.44, scatterY: 0.86 },
  { id: 'saturn', idx: 5, name: 'Saturn', distance: '9.58 AU', period: '29.5 years', orbitFrac: 0.87, r: 25.5, sphereDots: 2850, orbitDots: 310, speed: 0.038, L0: 49.94, n: 0.03345965, ringDots: 2200, ringInner: 1.28, ringOuter: 1.98, ringTilt: 0.34, ringRot: -0.22, scatterX: 0.88, scatterY: 0.18 },
  { id: 'uranus', idx: 6, name: 'Uranus', distance: '19.2 AU', period: '84 years', orbitFrac: 0.97, r: 18.0, sphereDots: 1220, orbitDots: 340, speed: 0.028, L0: 313.23, n: 0.01173129, scatterX: 0.9, scatterY: 0.72 },
  { id: 'neptune', idx: 7, name: 'Neptune', distance: '30.1 AU', period: '165 years', orbitFrac: 1.05, r: 18.5, sphereDots: 1280, orbitDots: 365, speed: 0.02, L0: 304.88, n: 0.00598103, scatterX: 0.72, scatterY: 0.9 },
];

/** Compute real heliocentric mean ecliptic angles (radians) for today's UTC date */
function computeTodayAngles(): number[] {
  const daysSinceJ2000 = (Date.now() - Date.UTC(2000, 0, 1, 12, 0, 0)) / 86_400_000;
  return SOLAR_PLANET_DEFS.map((p) => {
    const deg = (((p.L0 + p.n * daysSinceJ2000) % 360) + 360) % 360;
    return (deg * Math.PI) / 180;
  });
}

// Vertex Shader for ~18.5K crisp halftone ink dots with true hardware Z-depth & hover orbit highlight
const SOLAR_VS = `
precision highp float;

attribute vec4 aPos;   // xyz local coords, w: kind (0 sun, 2 planet, 3 saturn ring, 4 moon, 5 orbit, 6 belt, 8 bg, 9 telescope)
attribute vec4 aMeta;  // x: planetIdx (-1..7), y: baseSize, z: seed (0..1), w: shadeFlag (1 = halftone shadow from Sun)
attribute vec4 aCol;   // r, g, b, a (0..1)

uniform vec2 uRes;
uniform float uDpr;
uniform float uTime;
uniform float uSolarTime;
uniform float uScatter;
uniform vec2 uCenter;
uniform float uSysR;
uniform float uTiltY;
uniform float uAxisRot;
uniform float uSunR;
uniform float uScale;
uniform vec2 uCamOffset;
uniform vec2 uMouse;
uniform float uHoveredIdx; // -1 none, 0..7 planet
uniform vec4 uPlanets[8];  // xy: rotated plane pixel pos, z: drawR, w: zDepth (-1..1)

varying vec3 vColor;
varying float vAlpha;

vec2 hash2(float s) {
  return vec2(
    fract(sin(s * 127.1 + 311.7) * 43758.5453),
    fract(sin(s * 269.5 + 183.3) * 43758.5453)
  );
}

void main() {
  float kind = aPos.w;
  float pIdx = aMeta.x;
  float baseSz = aMeta.y;
  float seed = aMeta.z;
  float shadeFlag = aMeta.w;

  float cosA = cos(uAxisRot);
  float sinA = sin(uAxisRot);

  vec2 pos = uCenter;
  float zOrder = 0.5;
  vec3 col = aCol.rgb;
  float alpha = aCol.a;
  float sz = baseSz;

  if (kind < 0.5) {
    // 0: SUN soft halftone disc (larger warm dots at center tapering cleanly smaller toward edge — NO spikes!)
    float spin = uTime * 0.025;
    float cs = cos(spin);
    float sn = sin(spin);
    vec2 lp = vec2(aPos.x * cs - aPos.y * sn, aPos.x * sn + aPos.y * cs) * uSunR;
    pos = uCenter + lp + vec2(sin(uTime * 1.2 + seed * 6.283), cos(uTime * 1.1 + seed * 6.283)) * 0.25;
    zOrder = 0.5 - aPos.z * 0.04;
    sz = baseSz * max(0.84, uScale);
  } else if (kind < 2.5) {
    // 2: PLANET halftone ink-dot sphere with front/back depth & consistent Sun lighting
    vec4 pl = vec4(0.0);
    for (int i = 0; i < 8; i++) {
      if (abs(pIdx - float(i)) < 0.25) pl = uPlanets[i];
    }
    vec2 pCenter = pl.xy;
    float drawR = pl.z;
    float pZ = pl.w; // +1 front (lower), -1 back (higher)

    float pSpin = uSolarTime * (0.1 + 0.03 * mod(pIdx, 3.0));
    float cs = cos(pSpin);
    float sn = sin(pSpin);
    vec3 n = vec3(aPos.x * cs - aPos.z * sn, aPos.y, aPos.x * sn + aPos.z * cs);

    if (n.z < -0.15) {
      gl_Position = vec4(2.0, 2.0, 1.0, 1.0);
      gl_PointSize = 0.0;
      vAlpha = 0.0;
      return;
    }

    vec2 j = vec2(sin(uTime * 1.2 + seed * 6.283), cos(uTime * 1.1 + seed * 6.283)) * 0.2;
    pos = pCenter + n.xy * drawR + j;
    zOrder = (0.5 - pZ * 0.3) - n.z * 0.045;

    // Depth factor: front planets slightly darker/richer, back planets lighter/quieter
    float depthTone = smoothstep(-1.0, 1.0, pZ);
    alpha *= mix(0.68, 1.0, depthTone);

    if (shadeFlag > 0.5) {
      vec2 toSun = uCenter - pCenter;
      float len = max(1.0, length(toSun));
      vec3 lightDir = normalize(vec3(toSun / len, 0.22));
      float lit = dot(normalize(n), lightDir);
      float shadow = clamp(0.58 - lit * 0.72, 0.0, 1.0);
      vec3 deepBrown = vec3(0.165, 0.102, 0.071); // #2A1A12
      col = mix(col, deepBrown, smoothstep(0.28, 0.92, shadow) * 0.52);
      // Keep sunlit upper halves lush and evenly filled instead of shrinking into sparse gaps
      sz = baseSz * (0.98 + shadow * 0.24) * max(0.84, uScale);
      alpha *= mix(0.92, 1.0, shadow);
    }
  } else if (kind < 3.5) {
    // 3: SATURN RINGS (only Saturn has a ring!)
    vec4 sat = uPlanets[5];
    pos = sat.xy + aPos.xy * sat.z;
    zOrder = (0.5 - sat.w * 0.3) - aPos.z * 0.052;
    float depthTone = smoothstep(-1.0, 1.0, sat.w);
    alpha *= mix(0.68, 1.0, depthTone);
    sz = baseSz * max(0.82, uScale);
  } else if (kind < 4.5) {
    // 4: EARTH'S MOON orbiting cleanly
    vec4 earth = uPlanets[2];
    float ma = uSolarTime * 1.05;
    float mDist = earth.z + 12.0 * max(0.82, uScale);
    vec2 mCenter = earth.xy + vec2(cos(ma) * mDist, sin(ma) * mDist * 0.44);
    float mZ = sin(ma);
    pos = mCenter + aPos.xy * max(4.0, earth.z * 0.24);
    zOrder = (0.5 - earth.w * 0.3) - mZ * 0.06 - aPos.z * 0.01;
    sz = baseSz * max(0.82, uScale);
  } else if (kind < 5.5) {
    // 5: DOTTED ELLIPTICAL ORBITS (#3A2116 at ~30%, highlighted in #C2500F orange on planet hover!)
    float rx = aPos.x * uSysR;
    float ry = rx * uTiltY;
    float ang = aPos.y;
    vec2 ep = vec2(cos(ang) * rx, sin(ang) * ry);
    pos = uCenter + vec2(ep.x * cosA - ep.y * sinA, ep.x * sinA + ep.y * cosA);
    zOrder = 0.88;
    if (uHoveredIdx >= -0.2 && abs(pIdx - uHoveredIdx) < 0.25) {
      col = vec3(0.761, 0.314, 0.059); // #C2500F burnt orange orbit highlight!
      alpha = 0.88;
      sz = baseSz * 1.38;
      zOrder = 0.82;
    }
    alpha *= max(0.0, 1.0 - uScatter / 0.82);
  } else if (kind < 6.5) {
    // 6: NARROW LIGHT FEATHERED ASTEROID BELT between Mars & Jupiter
    float rx = aPos.x * uSysR;
    float ry = rx * uTiltY;
    float ang = aPos.y + uSolarTime * (0.09 + seed * 0.07);
    vec2 ep = vec2(cos(ang) * rx, sin(ang) * ry + aPos.z * 2.2);
    pos = uCenter + vec2(ep.x * cosA - ep.y * sinA, ep.x * sinA + ep.y * cosA);
    zOrder = 0.52 - sin(ang) * 0.16;
  } else if (kind < 8.5) {
    // 8: Crisp small & medium background star dots everywhere — full visibility on left, lighter around Solar System!
    vec2 bgDrift = vec2(sin(uTime * 0.25 + seed * 6.283), cos(uTime * 0.2 + seed * 6.283)) * 2.5;
    pos = vec2(aPos.x * uRes.x, aPos.y * uRes.y) + bgDrift;
    zOrder = 0.94;
    // Keep fewer/quieter background dots directly around the Solar System
    float dSys = length(pos - uCenter);
    float sysClear = smoothstep(uSysR * 0.42, uSysR * 1.24, dSys);
    if (seed > 0.34 && dSys < uSysR * 1.18) {
      alpha *= mix(0.0, 1.0, sysClear);
    } else {
      alpha *= mix(0.34, 1.0, sysClear);
    }
  } else {
    // 9: Crisp structured ink-dot refracting telescope on tripod in far bottom-left aiming toward Solar System
    float scopeScale = clamp(min(uRes.x, uRes.y) / 760.0, 0.56, 1.18) * (uRes.x >= 960.0 ? 1.28 : 0.92);
    vec2 scopeAnchor = vec2(uRes.x >= 960.0 ? uRes.x * 0.095 : uRes.x * 0.17, uRes.y >= 700.0 ? (uRes.x >= 960.0 ? uRes.y * 0.79 : uRes.y * 0.88) : uRes.y * 0.84);
    vec2 lp = aPos.xy * scopeScale;
    // Subtle breathing shimmer on the stargaze beam dots (aPos.z > 0.5)
    if (aPos.z > 0.5) {
      float flow = fract(aPos.z - 0.5 + uTime * 0.22);
      lp += vec2(cos(-0.56), sin(-0.56)) * flow * 76.0 * scopeScale;
      alpha *= sin(flow * 3.14159265) * 0.78;
    }
    pos = scopeAnchor + lp;
    zOrder = 0.72;
    sz = baseSz * scopeScale;
  }

  // Smooth staggered curved leftward scroll scatter
  if (uScatter > 0.001) {
    float pDelay = seed * 0.26;
    float localS = clamp((uScatter - pDelay) / (1.0 - pDelay), 0.0, 1.0);
    float easeS = localS * localS * (3.0 - 2.0 * localS);
    vec2 hs = hash2(seed * 91.7 + pIdx * 13.3);
    vec2 fromCenter = pos - uCenter;
    float outR = max(60.0, length(fromCenter));
    vec2 dir = fromCenter / outR;
    vec2 tang = vec2(-dir.y, dir.x);
    vec2 target = vec2(
      (hs.x * 1.08 - 0.04) * uRes.x,
      (hs.y * 1.08 - 0.04) * uRes.y
    );
    float arc = sin(easeS * 3.14159265) * (60.0 + seed * 50.0);
    float isBg = (kind > 7.5 && kind < 8.5) ? 1.0 : 0.0;
    float scFactor = isBg > 0.5 ? easeS * 0.3 : easeS;
    pos = mix(pos, target, scFactor)
      + tang * arc * (seed > 0.5 ? 1.0 : -1.0) * (isBg > 0.5 ? 0.2 : 1.0)
      + vec2(-sin(easeS * 3.14159265) * uRes.x * 0.06, 0.0);
    alpha *= mix(1.0, 0.72, scFactor);
  }

  pos += uCamOffset * (kind > 8.5 ? 0.34 : kind > 7.5 ? 0.28 : 0.68);

  // Subtle physical cursor repel
  vec2 toDot = pos - uMouse;
  float distM = length(toDot);
  if (distM < 82.0 && distM > 0.5) {
    float k = 1.0 - distM / 82.0;
    pos += (toDot / distM) * k * k * 13.0;
  }

  // Clean fade on orbits/belt if anything approaches the left text column
  if (uRes.x >= 960.0 && kind > 4.5 && kind < 7.5 && pos.x < uRes.x * 0.5) {
    alpha *= smoothstep(0.45, 0.5, pos.x / uRes.x);
  }

  if (alpha <= 0.008) {
    gl_Position = vec4(2.0, 2.0, 1.0, 1.0);
    gl_PointSize = 0.0;
    vAlpha = 0.0;
    return;
  }

  vec2 clip = (pos / uRes) * 2.0 - 1.0;
  float clipZ = clamp(zOrder * 2.0 - 1.0, -0.99, 0.99);
  gl_Position = vec4(clip.x, -clip.y, clipZ, 1.0);
  gl_PointSize = clamp(sz * uDpr, 0.9, 5.4 * uDpr);
  vColor = col;
  vAlpha = clamp(alpha, 0.0, 0.98);
}
`;

const SOLAR_FS = `
precision mediump float;

varying vec3 vColor;
varying float vAlpha;

void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float d2 = dot(uv, uv);
  if (d2 > 0.25) discard;
  float d = sqrt(d2);
  float edge = 1.0 - smoothstep(0.4, 0.5, d);
  gl_FragColor = vec4(vColor, vAlpha * edge);
}
`;

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

// Authentic yet editorial paper-friendly colors for each planet on #FAF4ED cream
function inkPlanetColor(id: string, nx: number, ny: number, nz: number, rand: () => number): [number, number, number] {
  if (id === 'mercury') {
    const crater = Math.sin(nx * 14 + ny * 9) * Math.cos(nz * 11) > 0.42;
    return crater ? hexToRgb('#554F4A') : rand() > 0.45 ? hexToRgb('#8A827A') : hexToRgb('#6E6760');
  }
  if (id === 'venus') {
    const swirl = Math.sin(ny * 8 + nx * 3) * 0.5 + 0.5;
    return swirl > 0.52 ? hexToRgb('#E2B060') : swirl > 0.25 ? hexToRgb('#C98232') : hexToRgb('#9E5B1E');
  }
  if (id === 'earth') {
    const land =
      Math.sin(nx * 4.2 + nz * 3.1 + 0.6) * Math.cos(ny * 3.4 - nx * 1.4) +
      Math.sin(ny * 7.2 + nz * 5.0) * 0.25;
    const isPole = Math.abs(ny) > 0.85;
    const isCloud = Math.sin(ny * 10.5 + nx * 6.0) * Math.cos(nz * 8.0) > 0.72;
    if (isPole || isCloud) return hexToRgb('#EAE3D8');
    if (land > 0.16) return rand() > 0.35 ? hexToRgb('#4B7A54') : hexToRgb('#355B3D');
    return rand() > 0.35 ? hexToRgb('#2E618E') : hexToRgb('#1D4468');
  }
  if (id === 'mars') {
    if (Math.abs(ny) > 0.88) return hexToRgb('#EFE3D2');
    return rand() > 0.3 ? hexToRgb('#C2500F') : hexToRgb('#8F3414');
  }
  if (id === 'jupiter') {
    const spotDist = Math.hypot((nx + 0.22) * 1.1, (ny - 0.28) * 1.9);
    if (nz > 0.15 && spotDist < 0.26) return hexToRgb('#B83D12');
    const band = Math.sin(ny * 17.5);
    if (band > 0.5) return hexToRgb('#E4CEB0');
    if (band > 0.05) return hexToRgb('#C46A34');
    if (band > -0.42) return hexToRgb('#8C5E40');
    return hexToRgb('#4E3324');
  }
  if (id === 'saturn') {
    const band = Math.sin(ny * 13.0);
    return band > 0.3 ? hexToRgb('#DEC294') : band > -0.35 ? hexToRgb('#BC9866') : hexToRgb('#866848');
  }
  if (id === 'uranus') {
    const band = Math.sin(ny * 9.0);
    return band > 0.2 ? hexToRgb('#8AC0C6') : hexToRgb('#5A929A');
  }
  // Neptune — rich deep cobalt-blue
  const band = Math.sin(ny * 11.0 + Math.cos(nx * 3.5) * 0.2);
  if (band > 0.45) return hexToRgb('#5E8ED4');
  if (band > -0.2) return hexToRgb('#2C5AA0');
  return hexToRgb('#1C3D72');
}

function buildBuffers(gl: WebGLRenderingContext): {
  posBuf: WebGLBuffer;
  metaBuf: WebGLBuffer;
  colBuf: WebGLBuffer;
  count: number;
} {
  const maxN = LIGHT_SOLAR_PARTICLE_COUNT;
  const posArr = new Float32Array(maxN * 4);
  const metaArr = new Float32Array(maxN * 4);
  const colArr = new Float32Array(maxN * 4);
  const rand = mulberry32(202612);
  const golden = Math.PI * (3 - Math.sqrt(5));
  let ptr = 0;

  const push = (
    px: number, py: number, pz: number, kind: number,
    pIdx: number, size: number, seed: number, shade: number,
    r: number, g: number, b: number, a: number
  ) => {
    if (ptr >= maxN) return;
    const o = ptr * 4;
    posArr[o] = px; posArr[o + 1] = py; posArr[o + 2] = pz; posArr[o + 3] = kind;
    metaArr[o] = pIdx; metaArr[o + 1] = size; metaArr[o + 2] = seed; metaArr[o + 3] = shade;
    colArr[o] = r; colArr[o + 1] = g; colArr[o + 2] = b; colArr[o + 3] = a;
    ptr++;
  };

  // 1) Sun — bold uniform big orange & golden-amber dots all the way to the rim (NO shrink/NO spikes!)
  const sunCount = 2600;
  for (let i = 0; i < sunCount; i++) {
    const rad = Math.pow(rand(), 0.56);
    const ang = rand() * Math.PI * 2;
    const x = Math.cos(ang) * rad;
    const y = Math.sin(ang) * rad;
    const z = Math.sqrt(Math.max(0, 1 - rad * rad));
    const size = 3.1 + rand() * 1.15;
    const [r, g, b] =
      rad < 0.42
        ? rand() > 0.22 ? hexToRgb('#C2500F') : hexToRgb('#E5983C')
        : rad < 0.8
          ? rand() > 0.32 ? hexToRgb('#C2500F') : hexToRgb('#DF8E3A')
          : rand() > 0.35 ? hexToRgb('#E59E48') : hexToRgb('#C2500F');
    push(x, y, z, 0, -1, size, rand(), 0, r, g, b, 0.82 + (1 - rad) * 0.14);
  }

  // 2) 8 Halftone Ink-Dot Planets + ONLY Saturn's Ring + Earth's Moon
  for (const p of SOLAR_PLANET_DEFS) {
    for (let i = 0; i < p.sphereDots; i++) {
      const y = 1 - (i / Math.max(1, p.sphereDots - 1)) * 2;
      const rr = Math.sqrt(Math.max(0, 1 - y * y));
      const th = golden * i + (rand() - 0.5) * 0.05;
      const nx = Math.cos(th) * rr;
      const nz = Math.sin(th) * rr;
      const [cr, cg, cb] = inkPlanetColor(p.id, nx, y, nz, rand);
      const dotSz = (p.id === 'earth' ? 2.45 : p.r >= 25 ? 2.65 : p.r >= 17 ? 2.35 : 2.15) + rand() * 0.65;
      push(nx, y, nz, 2, p.idx, dotSz, rand(), 1, cr, cg, cb, 0.92);
    }

    if (p.ringDots && p.ringInner && p.ringOuter && p.ringTilt !== undefined && p.ringRot !== undefined) {
      const cosR = Math.cos(p.ringRot);
      const sinR = Math.sin(p.ringRot);
      for (let k = 0; k < p.ringDots; k++) {
        const f = rand();
        if (f > 0.56 && f < 0.65) continue; // Cassini division gap
        const rad = p.ringInner + f * (p.ringOuter - p.ringInner);
        const a = rand() * Math.PI * 2;
        const ux = Math.cos(a) * rad;
        const uz = Math.sin(a) * rad;
        const uy = uz * p.ringTilt;
        const rx = ux * cosR - uy * sinR;
        const ry = ux * sinR + uy * cosR;
        const [cr, cg, cb] = f > 0.65 || f < 0.24 ? hexToRgb('#3A2116') : hexToRgb('#C99D6E');
        push(rx, ry, uz, 3, p.idx, 1.65 + rand() * 0.55, rand(), 0, cr, cg, cb, 0.78);
      }
    }

    if (p.hasMoon && p.moonDots) {
      for (let k = 0; k < p.moonDots; k++) {
        const y = 1 - (k / p.moonDots) * 2;
        const rr = Math.sqrt(Math.max(0, 1 - y * y));
        const th = golden * k;
        const [cr, cg, cb] = hexToRgb('#3A2116');
        push(Math.cos(th) * rr, y, Math.sin(th) * rr, 4, p.idx, 1.9, rand(), 0, cr, cg, cb, 0.9);
      }
    }

    // Crisp visible dotted elliptical orbit rings (#3A2116 at 34% opacity)
    for (let k = 0; k < p.orbitDots; k++) {
      const a = (k / p.orbitDots) * Math.PI * 2;
      const [cr, cg, cb] = hexToRgb('#3A2116');
      push(p.orbitFrac, a, 0, 5, p.idx, 1.85, rand(), 0, cr, cg, cb, 0.34);
    }
  }

  // 3) Narrow, light, edge-feathered asteroid belt between Mars & Jupiter
  const beltCount = 620;
  for (let i = 0; i < beltCount; i++) {
    const bell = (rand() + rand()) * 0.5;
    const frac = 0.642 + bell * 0.036;
    const ang = rand() * Math.PI * 2;
    const zJitter = (rand() - 0.5) * 1.2;
    const [cr, cg, cb] = rand() > 0.45 ? hexToRgb('#8A6A55') : hexToRgb('#CFA070');
    const edgeAlpha = 1 - Math.abs(bell - 0.5) * 1.5;
    push(frac, ang, zJitter, 6, -1, 1.3 + rand() * 0.55, rand(), 0, cr, cg, cb, 0.38 * edgeAlpha + 0.1);
  }

  // 4) Crisp visible small & medium background particles across the sky (~950 total)
  const bgCount = 950;
  for (let i = 0; i < bgCount; i++) {
    const isOrange = rand() > 0.76;
    const isMedium = rand() > 0.62;
    const size = isMedium ? 3.0 + rand() * 1.3 : 1.7 + rand() * 0.8;
    const [cr, cg, cb] = isOrange ? hexToRgb('#C2500F') : hexToRgb('#3A2116');
    const alpha = isOrange ? (isMedium ? 0.9 : 0.76) : (isMedium ? 0.78 : 0.62);
    push(rand(), rand(), rand(), 8, -1, size, rand(), 0, cr, cg, cb, alpha);
  }

  // 5) Crisp structured ink-dot refracting telescope on tripod (far bottom-left corner!)
  const tAng = -0.56;
  const ct = Math.cos(tAng);
  const st = Math.sin(tAng);
  const pushTube = (u: number, v: number, sz: number, hex: string, a: number, zTag = 0) => {
    const [cr, cg, cb] = hexToRgb(hex);
    push(u * ct - v * st, u * st + v * ct, zTag, 9, -1, sz, rand(), 0, cr, cg, cb, a);
  };
  const pushTubeLine = (u0: number, v0: number, u1: number, v1: number, step: number, sz: number, hex: string, a: number) => {
    const len = Math.hypot(u1 - u0, v1 - v0);
    const n = Math.max(1, Math.round(len / step));
    for (let i = 0; i <= n; i++) {
      const f = i / n;
      pushTube(u0 + (u1 - u0) * f, v0 + (v1 - v0) * f, sz, hex, a);
    }
  };
  const pushSeg = (x0: number, y0: number, x1: number, y1: number, step: number, sz: number, hex: string, a: number) => {
    const [cr, cg, cb] = hexToRgb(hex);
    const len = Math.hypot(x1 - x0, y1 - y0);
    const n = Math.max(1, Math.round(len / step));
    for (let i = 0; i <= n; i++) {
      const f = i / n;
      push(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, 0, 9, -1, sz, rand(), 0, cr, cg, cb, a);
    }
  };

  const tubeHalfH = (u: number) => {
    if (u >= 36) return 15.2; // flared dew shield
    const f = Math.max(0, Math.min(1, (u + 42) / 78));
    return 6.6 + f * 6.2;
  };

  // Main barrel: staggered hex halftone shading (silky smooth, zero boxy grid gaps!)
  let colIdx = 0;
  for (let u = -42; u <= 58; u += 2.15, colIdx++) {
    const hh = tubeHalfH(u);
    const isShield = u >= 36;
    const isFrontRim = u >= 54;
    const isRing = (u > 33.8 && u < 37.2) || (u > 5.8 && u < 9.6) || (u > -16.2 && u < -12.8);
    const stagger = (colIdx % 2) * 1.15;
    for (let v = -hh + 1.6 + stagger; v <= hh - 1.4; v += 2.3) {
      const tNorm = v / Math.max(1, hh); // -1 top (lit), +1 bottom (shadow)
      const hex = isFrontRim
        ? '#C2500F'
        : isRing
          ? '#C99D6E'
          : isShield
            ? tNorm < -0.25 ? '#C79B74' : tNorm < 0.3 ? '#664530' : '#2A1A12'
            : tNorm < -0.45
              ? '#DEB383'
              : tNorm < -0.05
                ? '#98755E'
                : tNorm < 0.5
                  ? '#523626'
                  : '#2A1A12';
      const a = isFrontRim || isRing ? 0.98 : tNorm > 0.3 ? 0.96 : 0.88;
      const sz = isFrontRim ? 2.35 : isRing ? 2.2 : tNorm > 0.3 ? 2.15 : 1.9;
      pushTube(u, v, sz, hex, a);
    }
  }
  // Crisp solid-looking outer ink borders of main tube & dew shield
  pushTubeLine(-42, -6.6, 36, -12.8, 1.5, 2.25, '#2A1A12', 0.99);
  pushTubeLine(-42, 6.6, 36, 12.8, 1.5, 2.25, '#2A1A12', 0.99);
  pushTubeLine(36, -15.2, 58.5, -15.2, 1.5, 2.35, '#2A1A12', 0.99);
  pushTubeLine(36, 15.2, 58.5, 15.2, 1.5, 2.35, '#2A1A12', 0.99);
  // Dew shield step cap & polished objective lens bezel with glint
  pushTubeLine(36, -15.2, 36, 15.2, 1.5, 2.25, '#C99D6E', 0.98);
  pushTubeLine(58.5, -15.2, 58.5, 15.2, 1.4, 2.45, '#C2500F', 0.99);
  pushTubeLine(60.6, -12.0, 60.6, 12.0, 1.7, 2.1, '#F2B66D', 0.95);
  pushTubeLine(60.2, -9.0, 60.2, -3.5, 1.6, 1.95, '#FFFCF8', 0.92);
  // Rear tube cap & twin brass cradle rings
  pushTubeLine(-42, -6.6, -42, 6.6, 1.5, 2.2, '#2A1A12', 0.98);
  pushTubeLine(-14.5, -8.8, -14.5, 8.8, 1.5, 2.2, '#C99D6E', 0.97);
  pushTubeLine(7.8, -10.6, 7.8, 10.6, 1.5, 2.2, '#C99D6E', 0.97);

  // Rear focuser drawtube + focuser wheel + filled angled diagonal eyepiece
  for (let u = -58; u <= -43; u += 2.1) {
    for (let v = -3.4; v <= 3.4; v += 2.0) {
      pushTube(u, v, 1.95, u < -55 ? '#C2500F' : '#3A2116', 0.96);
    }
  }
  pushTubeLine(-58, -4.0, -42, -4.0, 1.5, 2.1, '#2A1A12', 0.98);
  pushTubeLine(-58, 4.0, -42, 4.0, 1.5, 2.1, '#2A1A12', 0.98);
  // Solid filled eyepiece turret pointing up-left
  for (let v = -15; v <= -4; v += 2.0) {
    for (let u = -54; u <= -49; u += 2.0) {
      pushTube(u, v, 1.95, v < -12 ? '#C2500F' : u > -50.5 ? '#6E503E' : '#2A1A12', 0.96);
    }
  }
  pushTubeLine(-54.5, -4.0, -54.5, -15.5, 1.5, 2.15, '#2A1A12', 0.98);
  pushTubeLine(-48.5, -4.0, -48.5, -15.5, 1.5, 2.15, '#2A1A12', 0.98);
  pushTubeLine(-56, -16.0, -47, -16.0, 1.4, 2.35, '#C2500F', 0.99);
  // Crisp brass focuser knob under drawtube
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    pushTube(-46 + Math.cos(a) * 3.5, 7.2 + Math.sin(a) * 3.5, 1.9, '#C2500F', 0.96);
  }
  pushTube(-46, 7.2, 2.0, '#F2B66D', 0.95);

  // Properly rotated finderscope + twin mounting brackets above main tube
  pushTubeLine(-14, -19.5, 22, -19.5, 1.5, 2.0, '#2A1A12', 0.97);
  pushTubeLine(-14, -24.8, 22, -24.8, 1.5, 2.0, '#2A1A12', 0.97);
  pushTubeLine(-12.5, -22.2, 20.5, -22.2, 1.8, 1.95, '#8A6A55', 0.92);
  pushTubeLine(22.5, -25.2, 22.5, -19, 1.5, 2.2, '#C2500F', 0.98);
  pushTubeLine(-14.5, -24.8, -14.5, -19.5, 1.5, 2.05, '#C2500F', 0.96);
  pushTubeLine(-4, -9.8, -4, -19.5, 1.5, 2.0, '#2A1A12', 0.96);
  pushTubeLine(12, -11.0, 12, -19.5, 1.5, 2.0, '#2A1A12', 0.96);

  // Yoke cradle + equatorial mount head + counterweight shaft & classic counterweight disc
  pushSeg(-8, -2, -2, 8, 1.8, 2.0, '#2A1A12', 0.95);
  pushSeg(8, -6, 2, 8, 1.8, 2.0, '#2A1A12', 0.95);
  for (let i = 0; i < 72; i++) {
    const rad = Math.sqrt(i / 72) * 8.6;
    const ang = i * 2.39996;
    const [cr, cg, cb] = rad < 3.6 ? hexToRgb('#C2500F') : hexToRgb('#2A1A12');
    push(Math.cos(ang) * rad, Math.sin(ang) * rad + 5, 0, 9, -1, 2.1, rand(), 0, cr, cg, cb, 0.98);
  }
  pushSeg(5, 8, 23, 35, 1.8, 1.9, '#2A1A12', 0.95);
  for (let w = -5.5; w <= 5.5; w += 1.9) {
    for (let h = -4.0; h <= 4.0; h += 1.9) {
      push(18.5 + w * 0.82 - h * 0.56, 28.5 + w * 0.56 + h * 0.82, 0, 9, -1, 2.15, rand(), 0, ...hexToRgb(Math.abs(h) < 1.2 ? '#6E503E' : '#2A1A12'), 0.97);
    }
  }

  // Sharp dense double-rail tripod legs + rubber feet + spreader tray
  pushSeg(-4.5, 12, -46.5, 114, 1.7, 2.05, '#2A1A12', 0.98);
  pushSeg(-1.2, 12, -42, 114, 1.8, 1.9, '#6E503E', 0.92);
  pushSeg(4.5, 12, 46.5, 114, 1.7, 2.05, '#2A1A12', 0.98);
  pushSeg(1.2, 12, 42, 114, 1.8, 1.9, '#6E503E', 0.92);
  // Rear center leg (slightly softer for 3D depth)
  pushSeg(0, 12, 0, 118, 2.0, 1.85, '#7A6355', 0.82);
  // Horizontal spreader tray bar connecting all three legs
  pushSeg(-28, 66, 28, 66, 1.7, 2.1, '#C2500F', 0.95);
  pushSeg(-26, 68.8, 26, 68.8, 1.8, 1.9, '#2A1A12', 0.92);
  // Ground foot caps
  pushSeg(-49, 114.5, -39.5, 114.5, 1.5, 2.35, '#2A1A12', 0.99);
  pushSeg(39.5, 114.5, 49, 114.5, 1.5, 2.35, '#2A1A12', 0.99);
  pushSeg(-3, 118.5, 3, 118.5, 2.0, 2.0, '#6E503E', 0.84);

  // Subtle flowing stargaze spark trail drifting out of the front lens toward the Solar System
  for (let i = 0; i < 42; i++) {
    const u = 64 + rand() * 14;
    const v = (rand() - 0.5) * 18;
    pushTube(u, v, 1.45 + rand() * 0.95, rand() > 0.45 ? '#C2500F' : '#CFA070', 0.68, 0.5 + rand());
  }

  const makeBuf = (arr: Float32Array) => {
    const b = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, arr.subarray(0, ptr * 4), gl.STATIC_DRAW);
    return b;
  };
  return { posBuf: makeBuf(posArr), metaBuf: makeBuf(metaArr), colBuf: makeBuf(colArr), count: ptr };
}

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.warn('[LightSolarGL] shader error:', gl.getShaderInfoLog(s));
    gl.deleteShader(s);
    return null;
  }
  return s;
}

export class LightSolarSystemGL {
  private gl: WebGLRenderingContext;
  private program: WebGLProgram | null = null;
  private posBuf: WebGLBuffer | null = null;
  private metaBuf: WebGLBuffer | null = null;
  private colBuf: WebGLBuffer | null = null;
  private vertexCount = 0;
  private locs: { aPos: number; aMeta: number; aCol: number } = { aPos: -1, aMeta: -1, aCol: -1 };
  private u: Record<string, WebGLUniformLocation | null> = {};
  private planetUniformData = new Float32Array(8 * 4);
  private baseAngles: number[];

  constructor(gl: WebGLRenderingContext) {
    this.gl = gl;
    this.baseAngles = computeTodayAngles();
    const vs = compile(gl, gl.VERTEX_SHADER, SOLAR_VS);
    const fs = compile(gl, gl.FRAGMENT_SHADER, SOLAR_FS);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn('[LightSolarGL] link error:', gl.getProgramInfoLog(prog));
      gl.deleteProgram(prog);
      return;
    }

    this.program = prog;
    this.locs = {
      aPos: gl.getAttribLocation(prog, 'aPos'),
      aMeta: gl.getAttribLocation(prog, 'aMeta'),
      aCol: gl.getAttribLocation(prog, 'aCol'),
    };
    const names = [
      'uRes', 'uDpr', 'uTime', 'uSolarTime', 'uScatter', 'uCenter', 'uSysR',
      'uTiltY', 'uAxisRot', 'uSunR', 'uScale', 'uCamOffset', 'uMouse', 'uHoveredIdx',
    ];
    for (const n of names) this.u[n] = gl.getUniformLocation(prog, n);
    for (let i = 0; i < 8; i++) this.u[`uP${i}`] = gl.getUniformLocation(prog, `uPlanets[${i}]`);

    const bufs = buildBuffers(gl);
    this.posBuf = bufs.posBuf;
    this.metaBuf = bufs.metaBuf;
    this.colBuf = bufs.colBuf;
    this.vertexCount = bufs.count;
  }

  render(opts: {
    w: number;
    h: number;
    dpr: number;
    scatter: number;
    time: number;
    solarTime: number;
    mouseX: number;
    mouseY: number;
    camNx: number;
    camNy: number;
    camX: number;
    camY: number;
    bgRgb?: [number, number, number];
  }): { hits: SolarSystemPlanetHit[]; hovered: HoveredPlanetInfo | null } {
    const gl = this.gl;
    if (!this.program || !this.posBuf || !this.metaBuf || !this.colBuf || this.vertexCount === 0) {
      return { hits: [], hovered: null };
    }

    const { w, h, dpr, scatter, time, solarTime, mouseX, mouseY, camNx, camNy, camX, camY } = opts;
    const bgRgb = opts.bgRgb ?? [250 / 255, 244 / 255, 237 / 255];

    // Exact bounded fit: >= 40px gap from text column on left & >= 28px margin on right — Neptune never clips!
    const isDesktop = w >= 960;
    const leftEdge = isDesktop ? w * 0.48 + 42 : 24;
    const rightEdge = w - 28;
    const availW = Math.max(240, rightEdge - leftEdge);
    const baseSysR = Math.min(availW / 2.34, h * (isDesktop ? 0.43 : 0.3));
    const sysR = baseSysR * (1 + scatter * 0.38);
    const centerX = (leftEdge + rightEdge) * 0.5 - scatter * w * 0.14;
    const centerY = isDesktop ? h * 0.46 : h * 0.69;

    const tiltY = Math.max(0.4, Math.min(0.6, 0.48 + camNy * 0.085));
    const axisRot = -0.22 + camNx * 0.12;
    const cosA = Math.cos(axisRot);
    const sinA = Math.sin(axisRot);
    const scale = Math.max(0.68, Math.min(1.08, sysR / 260));
    const sunR = 38 * scale * (1 - scatter * 0.14);

    const hits: SolarSystemPlanetHit[] = [];
    let hovered: HoveredPlanetInfo | null = null;
    let hoveredIdx = -1;
    const localMX = mouseX - camX * 0.68;
    const localMY = mouseY - camY * 0.68;

    // Check planets first (back-to-front preference for front planets when overlapping)
    for (let i = 0; i < 8; i++) {
      const p = SOLAR_PLANET_DEFS[i];
      const rx = p.orbitFrac * sysR;
      const ry = rx * tiltY;
      const ang = this.baseAngles[i] + solarTime * p.speed * 1.25;
      const ex = Math.cos(ang) * rx;
      const ey = Math.sin(ang) * ry;
      const ox = centerX + (ex * cosA - ey * sinA);
      const oy = centerY + (ex * sinA + ey * cosA);
      const px = ox + (p.scatterX * w - ox) * scatter;
      const py = oy + (p.scatterY * h - oy) * scatter;
      const z = Math.sin(ang);
      // Foreground planets slightly larger for convincing depth
      const drawR = p.r * scale * (1 + z * 0.22) * (1 - scatter * 0.12);

      const o = i * 4;
      this.planetUniformData[o] = px;
      this.planetUniformData[o + 1] = py;
      this.planetUniformData[o + 2] = drawR;
      this.planetUniformData[o + 3] = z;

      hits.push({ idx: p.idx, id: p.id, x: px + camX * 0.68, y: py + camY * 0.68, r: drawR });
      if (scatter < 0.55 && Math.hypot(px - localMX, py - localMY) < Math.max(22, drawR + 10)) {
        if (!hovered || z > 0) {
          hoveredIdx = i;
          hovered = {
            id: p.id,
            name: p.name,
            distance: p.distance,
            period: p.period,
            note: p.note,
            x: px + camX * 0.68,
            y: py + camY * 0.68 - drawR - 14,
          };
        }
      }
    }

    // Allow hovering the Sun too!
    if (!hovered && scatter < 0.55 && Math.hypot(centerX - localMX, centerY - localMY) < sunR + 10) {
      hovered = {
        id: 'sun',
        name: 'Sun',
        distance: '0.00 AU',
        period: 'center of system',
        x: centerX + camX * 0.68,
        y: centerY + camY * 0.68 - sunR - 14,
      };
    }

    gl.clearColor(bgRgb[0], bgRgb[1], bgRgb[2], 1);
    gl.clearDepth(1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);

    gl.useProgram(this.program);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.posBuf);
    if (this.locs.aPos >= 0) {
      gl.enableVertexAttribArray(this.locs.aPos);
      gl.vertexAttribPointer(this.locs.aPos, 4, gl.FLOAT, false, 0, 0);
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, this.metaBuf);
    if (this.locs.aMeta >= 0) {
      gl.enableVertexAttribArray(this.locs.aMeta);
      gl.vertexAttribPointer(this.locs.aMeta, 4, gl.FLOAT, false, 0, 0);
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, this.colBuf);
    if (this.locs.aCol >= 0) {
      gl.enableVertexAttribArray(this.locs.aCol);
      gl.vertexAttribPointer(this.locs.aCol, 4, gl.FLOAT, false, 0, 0);
    }

    gl.uniform2f(this.u.uRes, w, h);
    gl.uniform1f(this.u.uDpr, dpr);
    gl.uniform1f(this.u.uTime, time);
    gl.uniform1f(this.u.uSolarTime, solarTime);
    gl.uniform1f(this.u.uScatter, scatter);
    gl.uniform2f(this.u.uCenter, centerX, centerY);
    gl.uniform1f(this.u.uSysR, sysR);
    gl.uniform1f(this.u.uTiltY, tiltY);
    gl.uniform1f(this.u.uAxisRot, axisRot);
    gl.uniform1f(this.u.uSunR, sunR);
    gl.uniform1f(this.u.uScale, scale);
    gl.uniform2f(this.u.uCamOffset, camX * 0.68, camY * 0.68);
    gl.uniform2f(this.u.uMouse, mouseX, mouseY);
    gl.uniform1f(this.u.uHoveredIdx, hoveredIdx);
    for (let i = 0; i < 8; i++) {
      const o = i * 4;
      gl.uniform4f(
        this.u[`uP${i}`],
        this.planetUniformData[o],
        this.planetUniformData[o + 1],
        this.planetUniformData[o + 2],
        this.planetUniformData[o + 3]
      );
    }

    gl.drawArrays(gl.POINTS, 0, this.vertexCount);
    if (this.locs.aPos >= 0) gl.disableVertexAttribArray(this.locs.aPos);
    if (this.locs.aMeta >= 0) gl.disableVertexAttribArray(this.locs.aMeta);
    if (this.locs.aCol >= 0) gl.disableVertexAttribArray(this.locs.aCol);
    gl.disable(gl.DEPTH_TEST);

    return { hits, hovered };
  }

  destroy() {
    const gl = this.gl;
    if (this.posBuf) gl.deleteBuffer(this.posBuf);
    if (this.metaBuf) gl.deleteBuffer(this.metaBuf);
    if (this.colBuf) gl.deleteBuffer(this.colBuf);
    if (this.program) gl.deleteProgram(this.program);
    this.program = null;
  }
}
