import { useId } from 'react';
import { DiagramKind } from '../content/projects';

interface ProjectCoverProps {
  kind: DiagramKind;
  specimenCode?: string;
  variant?: 'card' | 'hero';
  className?: string;
}

const FONT_MONO = "'JetBrains Mono', monospace";
const FONT_DISPLAY = "'Space Grotesk', sans-serif";

export const SPECIMEN_CODE: Record<DiagramKind, string> = {
  conveyor: '01 · VISION',
  vyomikx: '02 · ROBOTICS',
  mandi: '03 · SYSTEMS UX',
  osteo: '04 · IMAGING',
  balancing: '05 · CONTROL',
  trackself: '06 · FULL-STACK',
  h2s: '07 · SENSING',
};

/**
 * Bespoke, animated "Living Specimen" editorial cover visuals for each project.
 * 100% theme-reactive via CSS design tokens (--diagram-*, --accent, --star, --text, etc.)
 * so every cover toggles seamlessly between Light (Warm Cream) and Dark (Forest Teal) themes.
 */
export function ProjectCover({
  kind,
  specimenCode,
  variant = 'card',
  className = '',
}: ProjectCoverProps) {
  const uid = useId().replace(/:/g, '');
  const code = specimenCode ?? SPECIMEN_CODE[kind];

  return (
    <div
      style={{ backgroundColor: 'var(--diagram-bg)' }}
      className={`project-cover relative h-full w-full overflow-hidden select-none transition-colors duration-300 ${className}`}
    >
      {renderCover(kind, uid, variant)}

      {/* Theme-reactive Swiss catalog index pill */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface/85 px-2.5 py-1 font-mono text-[9.5px] font-medium uppercase tracking-[0.11em] text-ink backdrop-blur-md transition-colors duration-300 sm:top-3.5 sm:left-3.5 sm:text-[10px]"
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            kind === 'conveyor'
              ? 'bg-accent motion-safe:animate-pulse'
              : kind === 'vyomikx' || kind === 'osteo'
                ? 'bg-star'
                : 'bg-accent'
          }`}
        />
        <span>{variant === 'hero' ? `${code} · LIVE SPECIMEN` : code}</span>
      </span>
    </div>
  );
}

function renderCover(kind: DiagramKind, uid: string, variant: 'card' | 'hero') {
  switch (kind) {
    /* ───────────────────────────────────────────────────────────────────
     * 01 · OE CONVEYOR BELT — Theme-reactive Vision Inspection Viewport
     * ─────────────────────────────────────────────────────────────────── */
    case 'conveyor': {
      const scanGrad = `${uid}-cv-scan`;
      const beltClip = `${uid}-cv-clip`;
      const lineGlow = `${uid}-cv-glow`;
      return (
        <svg
          viewBox="0 0 640 360"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
          role="img"
          aria-label="Vision viewport showing cement bags moving across a YOLO and ByteTrack counting line"
        >
          <defs>
            <linearGradient id={scanGrad} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity="0" />
              <stop offset="50%" stopColor="var(--accent)" stopOpacity="0.22" />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={lineGlow} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.1" />
              <stop offset="50%" stopColor="var(--accent)" stopOpacity="0.8" />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.1" />
            </linearGradient>
            <clipPath id={beltClip}>
              <polygon points="-10,122 650,86 650,276 -10,248" />
            </clipPath>
          </defs>

          <rect width="640" height="360" fill="var(--diagram-bg)" />

          {/* Subtle inspection crosshair grid */}
          <g stroke="var(--text)" strokeOpacity="0.06" strokeWidth="1">
            {[160, 320, 480].map((x) => (
              <line key={x} x1={x} y1="0" x2={x} y2="360" />
            ))}
            {[120, 240].map((y) => (
              <line key={y} x1="0" y1={y} x2="640" y2={y} />
            ))}
          </g>

          {/* Top-right live RTSP indicator */}
          <g transform="translate(505, 22)">
            <rect width="110" height="26" rx="13" fill="var(--diagram-panel)" stroke="var(--diagram-stroke)" strokeWidth="1.4" />
            <circle cx="16" cy="13" r="4" fill="var(--accent)" className="cov-pulse" />
            <text x="28" y="17" fill="var(--text)" fontFamily={FONT_MONO} fontSize="10.5" fontWeight="600" letterSpacing="1.1">
              RTSP · WS
            </text>
          </g>

          {/* Perspective conveyor belt deck */}
          <polygon points="-10,114 650,76 650,286 -10,256" fill="var(--diagram-sub)" stroke="var(--diagram-stroke)" strokeWidth="2" />
          <g clipPath={`url(#${beltClip})`}>
            <rect x="-10" y="70" width="660" height="220" fill="var(--diagram-panel)" />
            {/* Animated rolling belt slats */}
            <g className="cov-belt-slide" stroke="var(--diagram-stroke)" strokeWidth="2" opacity="0.9">
              {Array.from({ length: 14 }, (_, i) => (
                <line key={i} x1={-60 + i * 64} y1="70" x2={-90 + i * 64} y2="290" />
              ))}
            </g>
            {/* Center guide stripe */}
            <line x1="-10" y1="185" x2="650" y2="180" stroke="var(--accent)" strokeOpacity="0.28" strokeWidth="2" strokeDasharray="16 14" />

            {/* Virtual counting laser line behind bags so labels stay crisp */}
            <line x1="364" y1="68" x2="364" y2="294" stroke={`url(#${lineGlow})`} strokeWidth="8" opacity="0.4" className="cov-laser-pulse" />
            <line x1="364" y1="68" x2="364" y2="294" stroke="var(--accent)" strokeWidth="2.5" strokeDasharray="8 5" />

            {/* Moving cement bags with attached ByteTrack YOLO boxes */}
            <g className="cov-bag-a">
              <rect x="78" y="148" width="112" height="72" rx="12" fill="var(--text)" fillOpacity="0.12" transform="translate(5,7)" />
              <rect x="78" y="148" width="112" height="72" rx="10" fill="var(--diagram-sub)" stroke="var(--muted)" strokeOpacity="0.45" strokeWidth="1.4" />
              <line x1="94" y1="148" x2="94" y2="220" stroke="var(--muted)" strokeOpacity="0.55" strokeWidth="1.8" strokeDasharray="4 4" />
              <line x1="174" y1="148" x2="174" y2="220" stroke="var(--muted)" strokeOpacity="0.55" strokeWidth="1.8" strokeDasharray="4 4" />
              <rect x="114" y="172" width="40" height="22" rx="4" fill="var(--accent)" />
              <text x="134" y="187" textAnchor="middle" fill="var(--accent-contrast)" fontFamily={FONT_MONO} fontSize="10" fontWeight="700">
                50KG
              </text>
              <path d="M68 156 V138 H86 M182 138 H200 V156 M68 212 V230 H86 M182 230 H200 V212" fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" />
              <rect x="68" y="114" width="84" height="22" rx="4" fill="var(--accent)" />
              <text x="76" y="129" fill="var(--accent-contrast)" fontFamily={FONT_MONO} fontSize="11" fontWeight="700">
                ID #14
              </text>
            </g>

            <g className="cov-bag-b">
              <rect x="302" y="138" width="118" height="80" rx="12" fill="var(--text)" fillOpacity="0.12" transform="translate(5,7)" />
              <rect x="302" y="138" width="118" height="80" rx="10" fill="var(--diagram-sub)" stroke="var(--star)" strokeOpacity="0.55" strokeWidth="1.5" />
              <line x1="319" y1="138" x2="319" y2="218" stroke="var(--muted)" strokeOpacity="0.55" strokeWidth="1.8" strokeDasharray="4 4" />
              <line x1="403" y1="138" x2="403" y2="218" stroke="var(--muted)" strokeOpacity="0.55" strokeWidth="1.8" strokeDasharray="4 4" />
              <rect x="341" y="166" width="40" height="22" rx="4" fill="var(--star)" />
              <text x="361" y="181" textAnchor="middle" fill="var(--accent-contrast)" fontFamily={FONT_MONO} fontSize="10" fontWeight="700">
                50KG
              </text>
              <path d="M292 146 V128 H310 M412 128 H430 V146 M292 210 V228 H310 M412 228 H430 V210" fill="none" stroke="var(--star)" strokeWidth="3" strokeLinecap="round" />
              <rect x="292" y="104" width="108" height="22" rx="4" fill="var(--star)" />
              <text x="300" y="119" fill="var(--accent-contrast)" fontFamily={FONT_MONO} fontSize="11" fontWeight="700">
                ID #12 · +1
              </text>
            </g>

            {/* Optical sweep highlight */}
            <rect x="-120" y="70" width="160" height="220" fill={`url(#${scanGrad})`} className="cov-scan-x" />
          </g>

          {/* Side rails */}
          <line x1="-10" y1="120" x2="650" y2="83" stroke="var(--muted)" strokeOpacity="0.55" strokeWidth="3.5" />
          <line x1="-10" y1="250" x2="650" y2="279" stroke="var(--muted)" strokeOpacity="0.55" strokeWidth="3.5" />

          {/* Counting line pill */}
          <line x1="364" y1="68" x2="364" y2="86" stroke="var(--accent)" strokeWidth="2.5" />
          <rect x="304" y="48" width="120" height="22" rx="11" fill="var(--accent)" />
          <text x="364" y="63" textAnchor="middle" fill="var(--accent-contrast)" fontFamily={FONT_MONO} fontSize="10.5" fontWeight="700" letterSpacing="0.8">
            COUNT LINE
          </text>

          {/* Outer viewport reticle ticks */}
          <g stroke="var(--accent)" strokeOpacity="0.4" strokeWidth="2" fill="none">
            <path d="M22 44 V22 H44" />
            <path d="M618 44 V22 H596" />
            <path d="M22 316 V338 H44" />
            <path d="M618 316 V338 H596" />
          </g>

          {/* Bottom telemetry bar (clears ZOOM pill on hero variant) */}
          <text x="30" y="330" fill="var(--muted)" fontFamily={FONT_MONO} fontSize="11.5" letterSpacing="0.8">
            {variant === 'hero' ? 'YOLO + BYTETRACK  ·  ' : 'YOLO + BYTETRACK'}
            {variant === 'hero' && (
              <tspan fill="var(--star)" fontWeight="600">SQLITE DEDUP</tspan>
            )}
          </text>
          {variant !== 'hero' && (
            <text x="610" y="330" textAnchor="end" fill="var(--star)" fontFamily={FONT_MONO} fontSize="11.5" fontWeight="600" letterSpacing="0.8">
              SQLITE DEDUP
            </text>
          )}
        </svg>
      );
    }

    /* ───────────────────────────────────────────────────────────────────
     * 02 · VYOMIKX — Theme-reactive Orbital Telemetry & Living Rigs
     * ─────────────────────────────────────────────────────────────────── */
    case 'vyomikx': {
      const skyGlow = `${uid}-vx-glow`;
      const sweepGrad = `${uid}-vx-sweep`;
      return (
        <svg
          viewBox="0 0 640 360"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
          role="img"
          aria-label="VyomikX orbital robotics showcase with animated robotic arm, F450 quadcopter, and vyomikx.in platform"
        >
          <defs>
            <radialGradient id={skyGlow} cx="50%" cy="48%" r="65%">
              <stop offset="0%" stopColor="var(--star)" stopOpacity="0.16" />
              <stop offset="100%" stopColor="var(--star)" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={sweepGrad} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--star)" stopOpacity="0" />
              <stop offset="100%" stopColor="var(--star)" stopOpacity="0.45" />
            </linearGradient>
          </defs>

          <rect width="640" height="360" fill="var(--diagram-bg)" />
          <rect width="640" height="360" fill={`url(#${skyGlow})`} />

          {/* Quiet celestial starfield */}
          <g fill="var(--muted)">
            {[
              [48, 86, 1.6, 0.5], [108, 44, 1.3, 0.35], [182, 294, 1.9, 0.5],
              [568, 62, 1.7, 0.5], [596, 148, 1.3, 0.35], [536, 286, 2, 0.45],
              [76, 244, 1.2, 0.3], [452, 42, 1.4, 0.4], [250, 312, 1.3, 0.35],
              [392, 322, 1.6, 0.4], [220, 68, 1.2, 0.3], [612, 260, 1.5, 0.4],
            ].map(([cx, cy, r, op], i) => (
              <circle key={i} cx={cx} cy={cy} r={r} opacity={op} />
            ))}
          </g>

          {/* Concentric orbital radar rings */}
          <g transform="translate(320, 180)">
            <circle r="154" fill="none" stroke="var(--star)" strokeOpacity="0.24" strokeWidth="1.2" strokeDasharray="5 8" />
            <circle r="112" fill="none" stroke="var(--accent)" strokeOpacity="0.3" strokeWidth="1.4" />
            <circle r="68" fill="none" stroke="var(--diagram-stroke)" strokeWidth="1.4" />
            <g className="cov-orbit-spin">
              <circle cx="112" cy="0" r="4.5" fill="var(--accent)" />
              <line x1="0" y1="0" x2="112" y2="0" stroke={`url(#${sweepGrad})`} strokeWidth="2" />
            </g>
          </g>

          {/* Constellation tether lines */}
          <g strokeWidth="1.6" strokeLinecap="round">
            <line x1="168" y1="208" x2="320" y2="146" stroke="var(--star)" strokeOpacity="0.5" strokeDasharray="5 5" />
            <line x1="472" y1="208" x2="320" y2="146" stroke="var(--accent)" strokeOpacity="0.5" strokeDasharray="5 5" />
            <line x1="168" y1="208" x2="472" y2="208" stroke="var(--diagram-stroke)" strokeDasharray="4 8" />
          </g>

          {/* Left: Articulated 5/6-DOF Robotic Arm Emblem */}
          <g transform="translate(106, 146)">
            <circle cx="60" cy="64" r="56" fill="var(--diagram-panel)" stroke="var(--star)" strokeOpacity="0.4" strokeWidth="1.6" />
            <rect x="28" y="88" width="64" height="10" rx="5" fill="var(--muted)" fillOpacity="0.55" />
            <rect x="44" y="76" width="32" height="14" rx="4" fill="var(--diagram-sub)" stroke="var(--star)" strokeOpacity="0.6" />
            <g className="cov-arm-sweep" style={{ transformOrigin: '60px 76px' }}>
              <line x1="60" y1="76" x2="42" y2="42" stroke="var(--accent)" strokeWidth="6" strokeLinecap="round" />
              <line x1="42" y1="42" x2="78" y2="26" stroke="var(--text)" strokeWidth="4.5" strokeLinecap="round" />
              <path d="M78 26 L90 21 M78 26 L86 35" stroke="var(--star)" strokeWidth="3" strokeLinecap="round" />
              <circle cx="42" cy="42" r="6" fill="var(--diagram-panel)" stroke="var(--accent)" strokeWidth="2.5" />
              <circle cx="78" cy="26" r="5" fill="var(--star)" />
            </g>
            <circle cx="60" cy="76" r="6.5" fill="var(--diagram-panel)" stroke="var(--star)" strokeWidth="2.5" />
            <text x="60" y="138" textAnchor="middle" fill="var(--muted)" fontFamily={FONT_MONO} fontSize="11" fontWeight="600" letterSpacing="0.8">
              5/6-DOF ARM
            </text>
          </g>

          {/* Right: F450 Quadcopter with spinning rotors */}
          <g transform="translate(414, 146)">
            <circle cx="60" cy="64" r="56" fill="var(--diagram-panel)" stroke="var(--accent)" strokeOpacity="0.4" strokeWidth="1.6" />
            <line x1="30" y1="36" x2="90" y2="92" stroke="var(--text)" strokeWidth="4" strokeLinecap="round" opacity="0.72" />
            <line x1="90" y1="36" x2="30" y2="92" stroke="var(--text)" strokeWidth="4" strokeLinecap="round" opacity="0.72" />
            {[
              [30, 36], [90, 36], [30, 92], [90, 92],
            ].map(([cx, cy], i) => (
              <g key={i} transform={`translate(${cx}, ${cy})`}>
                <circle r="17" fill="var(--star-soft)" stroke="var(--star)" strokeOpacity="0.72" strokeWidth="1.4" />
                <g className="cov-rotor-spin">
                  <line x1="-13" y1="0" x2="13" y2="0" stroke="var(--text)" strokeWidth="2.5" strokeLinecap="round" opacity="0.75" />
                </g>
                <circle r="3.5" fill="var(--accent)" />
              </g>
            ))}
            <rect x="46" y="50" width="28" height="28" rx="7" fill="var(--accent)" />
            <circle cx="60" cy="64" r="5" fill="var(--accent-contrast)" />
            <text x="60" y="138" textAnchor="middle" fill="var(--muted)" fontFamily={FONT_MONO} fontSize="11" fontWeight="600" letterSpacing="0.8">
              F450 QUAD
            </text>
          </g>

          {/* Centerpiece floating domain pill */}
          <g transform="translate(206, 98)">
            <rect width="228" height="84" rx="20" fill="var(--diagram-panel)" stroke="var(--accent)" strokeOpacity="0.7" strokeWidth="1.8" />
            <text x="114" y="42" textAnchor="middle" fill="var(--text)" fontFamily={FONT_DISPLAY} fontSize="30" fontWeight="700" letterSpacing="-0.5">
              vyomikx.in
            </text>
            <text x="114" y="65" textAnchor="middle" fill="var(--star)" fontFamily={FONT_MONO} fontSize="10.5" fontWeight="600" letterSpacing="1.4">
              OPEN HARDWARE
            </text>
          </g>

          {/* Verified impact pill */}
          <g transform="translate(194, 304)">
            <rect width="252" height="30" rx="15" fill="var(--accent-soft)" stroke="var(--accent)" strokeOpacity="0.55" />
            <text x="126" y="19" textAnchor="middle" fill="var(--accent)" fontFamily={FONT_MONO} fontSize="11" fontWeight="600" letterSpacing="0.9">
              100+ STUDENTS MENTORED
            </text>
          </g>
        </svg>
      );
    }

    /* ───────────────────────────────────────────────────────────────────
     * 03 · MANDI SAATHI — Theme-reactive Transit Queue Token Board
     * ─────────────────────────────────────────────────────────────────── */
    case 'mandi': {
      return (
        <svg
          viewBox="0 0 640 360"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
          role="img"
          aria-label="Mandi Saathi queue orchestration ticket board linking farmer tokens with mandi weighing bays"
        >
          <rect width="640" height="360" fill="var(--diagram-bg)" />

          {/* Architectural ledger lines */}
          <g stroke="var(--text)" strokeOpacity="0.06" strokeWidth="1">
            {[72, 144, 216, 288].map((y) => (
              <line key={y} x1="0" y1={y} x2="640" y2={y} />
            ))}
            {[160, 320, 480].map((x) => (
              <line key={x} x1={x} y1="0" x2={x} y2="360" />
            ))}
          </g>

          {/* Farmer Lane */}
          <g transform="translate(36, 78)">
            <rect width="568" height="72" rx="16" fill="var(--diagram-panel)" stroke="var(--diagram-stroke)" strokeWidth="1.6" />
            <text x="22" y="28" fill="var(--accent)" fontFamily={FONT_MONO} fontSize="11" fontWeight="700" letterSpacing="1.2">
              FARMER LANE
            </text>
            <line x1="24" y1="49" x2="310" y2="49" stroke="var(--diagram-stroke)" strokeWidth="4" strokeLinecap="round" />
            <line x1="24" y1="49" x2="310" y2="49" stroke="var(--accent)" strokeWidth="4" strokeLinecap="round" strokeDasharray="16 28" className="cov-lane-flow" />
            <text x="24" y="65" fill="var(--muted)" fontFamily={FONT_MONO} fontSize="9.5">
              SLOT · LIVE QUEUE · ALERT
            </text>
          </g>

          {/* Yard Console Lane */}
          <g transform="translate(36, 214)">
            <rect width="568" height="72" rx="16" fill="var(--diagram-sub)" stroke="var(--star)" strokeOpacity="0.45" strokeWidth="1.6" />
            <text x="22" y="28" fill="var(--star)" fontFamily={FONT_MONO} fontSize="11" fontWeight="700" letterSpacing="1.2">
              YARD CONSOLE
            </text>
            <line x1="24" y1="49" x2="310" y2="49" stroke="var(--diagram-stroke)" strokeWidth="4" strokeLinecap="round" />
            <line x1="24" y1="49" x2="310" y2="49" stroke="var(--star)" strokeWidth="4" strokeLinecap="round" strokeDasharray="18 26" className="cov-lane-flow-slow" />
            <text x="24" y="65" fill="var(--muted)" fontFamily={FONT_MONO} fontSize="9.5">
              CHECK-IN · BAY · SCALE
            </text>
          </g>

          {/* Elevated Perforated Digital Token Ticket */}
          <g className="cov-float-card" transform="translate(358, 54) rotate(-3)">
            <rect x="6" y="14" width="218" height="248" rx="20" fill="var(--text)" fillOpacity="0.14" />
            <rect width="218" height="248" rx="20" fill="var(--diagram-panel)" stroke="var(--diagram-stroke)" strokeWidth="1.8" />
            <path d="M0 20 Q0 0 20 0 H198 Q218 0 218 20 V60 H0 Z" fill="var(--accent)" />
            <text x="109" y="28" textAnchor="middle" fill="var(--accent-contrast)" fillOpacity="0.88" fontFamily={FONT_MONO} fontSize="10.5" fontWeight="600" letterSpacing="1.6">
              DIGITAL TOKEN
            </text>
            <text x="109" y="48" textAnchor="middle" fill="var(--accent-contrast)" fontFamily={FONT_DISPLAY} fontSize="14" fontWeight="700">
              MANDI SAATHI
            </text>

            <text x="109" y="138" textAnchor="middle" fill="var(--text)" fontFamily={FONT_DISPLAY} fontSize="64" fontWeight="700" letterSpacing="-2">
              #42
            </text>

            <circle cx="0" cy="166" r="10" fill="var(--diagram-bg)" stroke="var(--diagram-stroke)" strokeWidth="1.6" />
            <circle cx="218" cy="166" r="10" fill="var(--diagram-bg)" stroke="var(--diagram-stroke)" strokeWidth="1.6" />
            <line x1="18" y1="166" x2="200" y2="166" stroke="var(--diagram-stroke)" strokeWidth="1.8" strokeDasharray="5 5" />

            <text x="24" y="196" fill="var(--muted)" fontFamily={FONT_MONO} fontSize="10" letterSpacing="1">
              FLOW
            </text>
            <text x="24" y="219" fill="var(--text)" fontFamily={FONT_DISPLAY} fontSize="17" fontWeight="700">
              Slot → Bay
            </text>
            <rect x="136" y="196" width="60" height="28" rx="14" fill="var(--star)" />
            <text x="166" y="214" textAnchor="middle" fill="var(--accent-contrast)" fontFamily={FONT_MONO} fontSize="10.5" fontWeight="700">
              QUEUE
            </text>
          </g>

          <text x="36" y="330" fill="var(--muted)" fontFamily={FONT_MONO} fontSize="11.5" fontWeight="600" letterSpacing="1">
            DUAL-LANE SLOT ORCHESTRATION
          </text>
        </svg>
      );
    }

    /* ───────────────────────────────────────────────────────────────────
     * 04 · OSTEO_OPTIX — Theme-reactive Screening Lightbox & ROI Scan
     * ─────────────────────────────────────────────────────────────────── */
    case 'osteo': {
      const boneGrad = `${uid}-os-bone`;
      const scanBar = `${uid}-os-scan`;
      const boxClip = `${uid}-os-clip`;
      return (
        <svg
          viewBox="0 0 640 360"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
          role="img"
          aria-label="Clinical imaging screening lightbox showing stylized bone radiograph with ROI triage scan bar"
        >
          <defs>
            <linearGradient id={boneGrad} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--text)" stopOpacity="0.16" />
              <stop offset="46%" stopColor="var(--text)" stopOpacity="0.68" />
              <stop offset="72%" stopColor="var(--star)" stopOpacity="0.45" />
              <stop offset="100%" stopColor="var(--text)" stopOpacity="0.12" />
            </linearGradient>
            <linearGradient id={scanBar} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="var(--star)" stopOpacity="0" />
              <stop offset="70%" stopColor="var(--star)" stopOpacity="0.3" />
              <stop offset="100%" stopColor="var(--star)" stopOpacity="0.92" />
            </linearGradient>
            <clipPath id={boxClip}>
              <rect x="64" y="48" width="218" height="264" rx="14" />
            </clipPath>
          </defs>

          <rect width="640" height="360" fill="var(--diagram-bg)" />

          {/* Left radiographic film viewport */}
          <rect x="64" y="48" width="218" height="264" rx="14" fill="var(--diagram-panel)" stroke="var(--diagram-stroke)" strokeWidth="1.8" />

          {/* Measurement ruler ticks */}
          <g stroke="var(--star)" strokeOpacity="0.48" strokeWidth="1.4">
            {Array.from({ length: 13 }, (_, i) => (
              <line key={i} x1="72" y1={68 + i * 19} x2={i % 3 === 0 ? 86 : 79} y2={68 + i * 19} />
            ))}
          </g>

          <g clipPath={`url(#${boxClip})`}>
            <ellipse cx="176" cy="180" rx="68" ry="118" fill="var(--star)" fillOpacity="0.09" />
            <path
              d="M174 52 C148 52 134 72 140 94 C144 108 153 118 154 134 L154 226 C153 242 142 252 138 268 C134 290 150 308 174 308 C198 308 214 290 210 268 C206 252 195 242 194 226 L194 134 C195 118 204 108 208 94 C214 72 200 52 174 52 Z"
              fill={`url(#${boneGrad})`}
            />
            <path
              d="M174 108 C164 108 164 128 165 144 L165 216 C164 232 164 252 174 252 C184 252 184 232 183 216 L183 144 C184 128 184 108 174 108 Z"
              fill="var(--diagram-panel)"
              fillOpacity="0.45"
            />
            <rect x="122" y="136" width="104" height="86" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="2" strokeDasharray="6 4" />
            <path d="M122 152 V136 H138 M210 136 H226 V152 M122 206 V222 H138 M210 222 H226 V206" fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" />

            <g className="cov-xray-scan">
              <rect x="64" y="54" width="218" height="32" fill={`url(#${scanBar})`} />
            </g>
          </g>

          {/* Right side: crisp qualitative triage summary */}
          <g transform="translate(322, 68)">
            <text x="0" y="18" fill="var(--star)" fontFamily={FONT_MONO} fontSize="11" fontWeight="600" letterSpacing="1.4">
              TRIAGE PIPELINE
            </text>
            <text x="0" y="54" fill="var(--text)" fontFamily={FONT_DISPLAY} fontSize="30" fontWeight="700" letterSpacing="-0.5">
              Osteo_Optix
            </text>
            <text x="0" y="78" fill="var(--muted)" fontFamily={FONT_MONO} fontSize="11">
              SCREENING SUPPORT · NOT DIAGNOSIS
            </text>

            {[
              { label: '01 · QUALITY GATE', w: 260, color: 'var(--star)' },
              { label: '02 · ROI EXTRACT', w: 214, color: 'var(--star)' },
              { label: '03 · CLINICIAN HANDOFF', w: 172, color: 'var(--accent)' },
            ].map((row, i) => (
              <g key={row.label} transform={`translate(0, ${108 + i * 44})`}>
                <text x="0" y="14" fill="var(--text)" fontFamily={FONT_MONO} fontSize="11" letterSpacing="0.8">
                  {row.label}
                </text>
                <rect x="0" y="22" width="260" height="8" rx="4" fill="var(--diagram-sub)" />
                <rect x="0" y="22" width={row.w} height="8" rx="4" fill={row.color} opacity="0.92" />
              </g>
            ))}

            <rect x="0" y="242" width="206" height="28" rx="14" fill="var(--accent-soft)" stroke="var(--accent)" strokeOpacity="0.6" />
            <text x="103" y="260" textAnchor="middle" fill="var(--accent)" fontFamily={FONT_MONO} fontSize="10.5" fontWeight="600" letterSpacing="0.9">
              HUMAN-IN-THE-LOOP
            </text>
          </g>
        </svg>
      );
    }

    /* ───────────────────────────────────────────────────────────────────
     * 05 · SELF-BALANCING ROBOT — Theme-reactive Drafting Pendulum Sheet
     * ─────────────────────────────────────────────────────────────────── */
    case 'balancing': {
      const sheetGrid = `${uid}-sb-grid`;
      const waveClip = `${uid}-sb-wave`;
      return (
        <svg
          viewBox="0 0 640 360"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
          role="img"
          aria-label="Engineering drafting schematic of a two-wheel self-balancing Arduino robot with oscillating PID pitch waveform"
        >
          <defs>
            <pattern id={sheetGrid} width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="var(--diagram-stroke)" strokeWidth="0.9" opacity="0.85" />
            </pattern>
            <clipPath id={waveClip}>
              <rect x="318" y="96" width="276" height="148" rx="12" />
            </clipPath>
          </defs>

          <rect width="640" height="360" fill="var(--diagram-bg)" />
          <rect width="640" height="360" fill={`url(#${sheetGrid})`} />

          <line x1="36" y1="292" x2="604" y2="292" stroke="var(--text)" strokeOpacity="0.28" strokeWidth="2" />

          <g transform="translate(178, 252)">
            <path d="M -98 -108 A 145 145 0 0 1 98 -108" fill="none" stroke="var(--muted)" strokeOpacity="0.45" strokeWidth="1.4" strokeDasharray="5 5" />
            <line x1="0" y1="0" x2="0" y2="-168" stroke="var(--accent)" strokeOpacity="0.4" strokeWidth="1.5" strokeDasharray="4 4" />
            <text x="0" y="-176" textAnchor="middle" fill="var(--accent)" fontFamily={FONT_MONO} fontSize="11" fontWeight="700">
              0°
            </text>
            <text x="-108" y="-114" textAnchor="end" fill="var(--muted)" fontFamily={FONT_MONO} fontSize="10">
              -15°
            </text>
            <text x="108" y="-114" fill="var(--muted)" fontFamily={FONT_MONO} fontSize="10">
              +15°
            </text>

            <g className="cov-pendulum" style={{ transformOrigin: '0px 0px' }}>
              <rect x="-20" y="-134" width="40" height="130" rx="8" fill="var(--diagram-panel)" stroke="var(--text)" strokeWidth="2.5" />
              <rect x="-32" y="-122" width="64" height="30" rx="6" fill="var(--accent)" />
              <text x="0" y="-103" textAnchor="middle" fill="var(--accent-contrast)" fontFamily={FONT_MONO} fontSize="10" fontWeight="700">
                LI-ION
              </text>
              <rect x="-30" y="-76" width="60" height="20" rx="4" fill="var(--star)" />
              <text x="0" y="-62" textAnchor="middle" fill="var(--accent-contrast)" fontFamily={FONT_MONO} fontSize="9.5" fontWeight="700">
                MPU6050
              </text>
              <circle cx="0" cy="-148" r="9" fill="var(--accent)" />
              <circle cx="0" cy="-148" r="3" fill="var(--accent-contrast)" />
            </g>

            <circle cx="0" cy="0" r="40" fill="var(--diagram-panel)" stroke="var(--text)" strokeWidth="6" />
            <circle cx="0" cy="0" r="26" fill="none" stroke="var(--accent)" strokeWidth="2" strokeDasharray="6 6" />
            <circle cx="0" cy="0" r="9" fill="var(--accent)" />
            <circle cx="0" cy="0" r="3.5" fill="var(--diagram-panel)" />
          </g>

          <g>
            <rect x="318" y="96" width="276" height="148" rx="14" fill="var(--diagram-panel)" stroke="var(--diagram-stroke)" strokeWidth="1.8" />
            <text x="336" y="122" fill="var(--accent)" fontFamily={FONT_MONO} fontSize="10.5" fontWeight="700" letterSpacing="1">
              PID STEP RESPONSE
            </text>
            <line x1="336" y1="176" x2="576" y2="176" stroke="var(--muted)" strokeOpacity="0.4" strokeWidth="1.2" strokeDasharray="4 4" />
            <g clipPath={`url(#${waveClip})`}>
              <path
                className="cov-wave-scroll"
                d="M 318 176 Q 340 120 362 176 T 406 176 T 450 176 T 494 176 T 538 176 T 582 176 T 626 176"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="3"
                strokeLinecap="round"
                opacity="0.28"
              />
              <path
                d="M 336 130 C 354 130 364 218 386 218 C 408 218 416 146 438 146 C 460 146 468 196 490 196 C 512 196 520 168 544 174 L 576 176"
                fill="none"
                stroke="var(--star)"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx="576" cy="176" r="4.5" fill="var(--accent)" />
            </g>
            <text x="336" y="228" fill="var(--muted)" fontFamily={FONT_MONO} fontSize="10">
              0.98·GYRO + 0.02·ACCEL → θ ≈ 0°
            </text>
          </g>

          <text x="318" y="274" fill="var(--text)" fontFamily={FONT_DISPLAY} fontSize="22" fontWeight="700">
            Arduino · I²C · PID
          </text>
          <text x="36" y="330" fill="var(--muted)" fontFamily={FONT_MONO} fontSize="11.5" fontWeight="600" letterSpacing="0.9">
            INVERTED PENDULUM CONTROL LOOP
          </text>
        </svg>
      );
    }

    /* ───────────────────────────────────────────────────────────────────
     * 06 · TRACKSELF — Theme-reactive Layered RBAC Portal Deck
     * ─────────────────────────────────────────────────────────────────── */
    case 'trackself': {
      const dotPat = `${uid}-ts-dot`;
      return (
        <svg
          viewBox="0 0 640 360"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
          role="img"
          aria-label="TrackSelf layered portals for Student, Teacher, and Admin roles protected by session RBAC and MySQL"
        >
          <defs>
            <pattern id={dotPat} width="22" height="22" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.2" fill="var(--muted)" opacity="0.22" />
            </pattern>
          </defs>

          <rect width="640" height="360" fill="var(--diagram-bg)" />
          <rect width="640" height="360" fill={`url(#${dotPat})`} />

          <g className="cov-card-left" transform="translate(54, 86) rotate(-6)">
            <rect width="184" height="196" rx="16" fill="var(--diagram-panel)" stroke="var(--diagram-stroke)" strokeWidth="1.6" />
            <rect x="0" y="0" width="184" height="38" rx="16" fill="var(--diagram-sub)" />
            <rect x="0" y="22" width="184" height="16" fill="var(--diagram-sub)" />
            <circle cx="20" cy="19" r="4.5" fill="var(--star)" />
            <text x="34" y="23" fill="var(--star)" fontFamily={FONT_MONO} fontSize="10.5" fontWeight="700">
              STUDENT
            </text>
            <rect x="20" y="60" width="96" height="10" rx="5" fill="var(--text)" opacity="0.16" />
            <rect x="20" y="84" width="144" height="14" rx="7" fill="var(--diagram-sub)" />
            <rect x="20" y="84" width="104" height="14" rx="7" fill="var(--star)" opacity="0.72" />
            <rect x="20" y="114" width="144" height="14" rx="7" fill="var(--diagram-sub)" />
            <rect x="20" y="114" width="84" height="14" rx="7" fill="var(--accent)" opacity="0.65" />
            <rect x="20" y="148" width="118" height="26" rx="8" fill="var(--diagram-sub)" />
            <text x="32" y="165" fill="var(--muted)" fontFamily={FONT_MONO} fontSize="9.5">READ-ONLY</text>
          </g>

          <g className="cov-card-right" transform="translate(402, 82) rotate(6)">
            <rect width="184" height="196" rx="16" fill="var(--diagram-panel)" stroke="var(--diagram-stroke)" strokeWidth="1.6" />
            <rect x="0" y="0" width="184" height="38" rx="16" fill="var(--diagram-sub)" />
            <rect x="0" y="22" width="184" height="16" fill="var(--diagram-sub)" />
            <circle cx="20" cy="19" r="4.5" fill="var(--accent)" />
            <text x="34" y="23" fill="var(--accent)" fontFamily={FONT_MONO} fontSize="10.5" fontWeight="700">
              ADMIN
            </text>
            <g stroke="var(--accent)" strokeOpacity="0.5" strokeWidth="1.6">
              <line x1="60" y1="84" x2="124" y2="118" />
              <line x1="60" y1="84" x2="60" y2="146" />
            </g>
            <rect x="22" y="68" width="76" height="32" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" strokeOpacity="0.6" />
            <text x="60" y="88" textAnchor="middle" fill="var(--accent)" fontFamily={FONT_MONO} fontSize="9.5" fontWeight="700">USERS</text>
            <rect x="92" y="106" width="74" height="30" rx="8" fill="var(--diagram-sub)" stroke="var(--diagram-stroke)" />
            <text x="129" y="125" textAnchor="middle" fill="var(--text)" fontFamily={FONT_MONO} fontSize="9.5">ROLES</text>
            <rect x="22" y="140" width="90" height="30" rx="8" fill="var(--diagram-sub)" stroke="var(--diagram-stroke)" />
            <text x="67" y="159" textAnchor="middle" fill="var(--text)" fontFamily={FONT_MONO} fontSize="9.5">COHORTS</text>
          </g>

          <g className="cov-float-card" transform="translate(198, 60)">
            <rect x="6" y="14" width="244" height="224" rx="20" fill="var(--text)" fillOpacity="0.14" />
            <rect width="244" height="224" rx="20" fill="var(--diagram-panel)" stroke="var(--accent)" strokeOpacity="0.65" strokeWidth="2" />
            <rect x="22" y="24" width="54" height="54" rx="14" fill="var(--accent)" />
            <path d="M40 49 V42 A9 9 0 0 1 58 42 V49" fill="none" stroke="var(--accent-contrast)" strokeWidth="2.8" strokeLinecap="round" />
            <rect x="36" y="48" width="26" height="20" rx="5" fill="var(--accent-contrast)" />
            <circle cx="49" cy="58" r="2.8" fill="var(--accent)" />

            <text x="90" y="46" fill="var(--text)" fontFamily={FONT_DISPLAY} fontSize="24" fontWeight="700">
              TrackSelf
            </text>
            <text x="90" y="66" fill="var(--accent)" fontFamily={FONT_MONO} fontSize="10.5" fontWeight="700" letterSpacing="1">
              SESSION RBAC
            </text>

            {[
              { role: 'Student', badge: 'VIEW', c: 'var(--star)' },
              { role: 'Teacher', badge: 'GRADE', c: 'var(--accent)' },
              { role: 'Admin', badge: 'MANAGE', c: 'var(--text)' },
            ].map((r, i) => (
              <g key={r.role} transform={`translate(22, ${96 + i * 38})`}>
                <rect width="200" height="30" rx="9" fill="var(--diagram-sub)" />
                <circle cx="15" cy="15" r="4" fill={r.c} />
                <text x="27" y="19" fill="var(--text)" fontFamily={FONT_DISPLAY} fontSize="13" fontWeight="600">
                  {r.role}
                </text>
                <text x="188" y="19" textAnchor="end" fill="var(--muted)" fontFamily={FONT_MONO} fontSize="9.5" fontWeight="600">
                  {r.badge}
                </text>
              </g>
            ))}
          </g>

          <text x="320" y="328" textAnchor="middle" fill="var(--muted)" fontFamily={FONT_MONO} fontSize="11.5" fontWeight="600" letterSpacing="1">
            PHP · NORMALIZED MYSQL · 3 PORTALS
          </text>
        </svg>
      );
    }

    /* ───────────────────────────────────────────────────────────────────
     * 07 · H2S (theme-reactive legacy fallback)
     * ─────────────────────────────────────────────────────────────────── */
    case 'h2s':
    default: {
      return (
        <svg
          viewBox="0 0 640 360"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
          role="img"
          aria-label="Colorimetric H2S exposure wristband calibration visual"
        >
          <rect width="640" height="360" fill="var(--diagram-bg)" />
          <rect x="132" y="138" width="376" height="84" rx="42" fill="var(--diagram-sub)" stroke="var(--accent)" strokeOpacity="0.55" strokeWidth="2" />
          <rect x="250" y="114" width="140" height="132" rx="18" fill="var(--diagram-panel)" stroke="var(--diagram-stroke)" strokeWidth="1.8" />
          <rect x="274" y="142" width="92" height="58" rx="8" fill="var(--accent)" className="cov-pulse" />
          <text x="320" y="180" textAnchor="middle" fill="var(--accent-contrast)" fontFamily={FONT_DISPLAY} fontSize="26" fontWeight="700">
            H₂S
          </text>
          <text x="320" y="228" textAnchor="middle" fill="var(--muted)" fontFamily={FONT_MONO} fontSize="10">
            ΔE CALIBRATED
          </text>
        </svg>
      );
    }
  }
}
