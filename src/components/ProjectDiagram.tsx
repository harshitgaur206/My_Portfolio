import { DiagramKind } from '../content/projects';

interface ProjectDiagramProps {
  kind: DiagramKind;
  mode?: 'cover' | 'flow';
  className?: string;
}

const FONT_MONO = "'JetBrains Mono', monospace";
const FONT_DISPLAY = "'Space Grotesk', sans-serif";

const C = {
  bg: 'var(--diagram-bg)',
  panel: 'var(--diagram-panel)',
  sub: 'var(--diagram-sub)',
  stroke: 'var(--diagram-stroke)',
  ink: 'var(--text)',
  muted: 'var(--muted)',
  accent: 'var(--accent)',
  accentInk: 'var(--accent-contrast)',
  star: 'var(--star)',
  accentSoft: 'var(--accent-soft)',
  starSoft: 'var(--star-soft)',
};

function CoverSvg({ kind }: { kind: DiagramKind }) {
  switch (kind) {
    case 'conveyor':
      return (
        <svg viewBox="0 0 640 360" className="h-full w-full" role="img" aria-label="Annotated conveyor belt frame showing YOLO bounding boxes, ByteTrack IDs, ROI zone, and counting line">
          <rect width="640" height="360" fill={C.bg} />
          <polygon points="0,120 640,86 640,274 0,248" fill={C.panel} stroke={C.stroke} strokeWidth="1.5" />
          <line x1="0" y1="184" x2="640" y2="180" stroke={C.stroke} strokeDasharray="10 10" />
          {[90, 210, 330, 450, 570].map((x) => (
            <line key={x} x1={x} y1={108 - (x / 640) * 18} x2={x} y2={252 + (x / 640) * 18} stroke={C.stroke} strokeWidth="1.8" opacity="0.65" />
          ))}
          <polygon
            points="120,104 548,96 548,266 120,256"
            fill={C.accentSoft}
            stroke={C.accent}
            strokeOpacity="0.55"
            strokeDasharray="6 5"
            strokeWidth="1.5"
          />
          <text x="130" y="122" fill={C.accent} fontFamily={FONT_MONO} fontSize="10" letterSpacing="1">
            ROI ZONE · ACTIVE
          </text>
          <line x1="362" y1="90" x2="362" y2="272" stroke={C.star} strokeWidth="2.5" strokeDasharray="7 4" />
          <rect x="314" y="64" width="96" height="20" rx="10" fill={C.panel} stroke={C.star} strokeOpacity="0.7" />
          <text x="362" y="77.5" textAnchor="middle" fill={C.star} fontFamily={FONT_MONO} fontSize="9.5" letterSpacing="0.8">
            COUNT LINE
          </text>
          {/* Bag 1 */}
          <rect x="148" y="150" width="98" height="60" rx="8" fill={C.sub} stroke={C.stroke} />
          <rect x="142" y="144" width="110" height="72" rx="4" fill="none" stroke={C.accent} strokeWidth="1.8" />
          <rect x="142" y="126" width="84" height="18" rx="3" fill={C.accent} />
          <text x="148" y="138" fill={C.accentInk} fontFamily={FONT_MONO} fontSize="9.5" fontWeight="600">
            BAG · ID #14
          </text>
          {/* Bag 2 */}
          <rect x="314" y="146" width="102" height="64" rx="8" fill={C.sub} stroke={C.star} strokeOpacity="0.5" />
          <rect x="308" y="140" width="114" height="76" rx="4" fill="none" stroke={C.star} strokeWidth="2" />
          <rect x="308" y="122" width="94" height="18" rx="3" fill={C.star} />
          <text x="314" y="134" fill={C.accentInk} fontFamily={FONT_MONO} fontSize="9.5" fontWeight="600">
            ID #12 · +1 OK
          </text>
          {/* Bag 3 */}
          <rect x="460" y="156" width="76" height="52" rx="8" fill={C.sub} stroke={C.stroke} />
          <rect x="454" y="150" width="88" height="64" rx="4" fill="none" stroke={C.accent} strokeOpacity="0.65" strokeWidth="1.4" />
          <text x="458" y="143" fill={C.muted} fontFamily={FONT_MONO} fontSize="9">
            ID #11 · LOGGED
          </text>
          {/* HUD strip */}
          <rect x="24" y="298" width="592" height="38" rx="10" fill={C.panel} stroke={C.stroke} />
          <text x="42" y="321" fill={C.muted} fontFamily={FONT_MONO} fontSize="10.5">
            STREAM: <tspan fill={C.accent}>RTSP / WS</tspan>
          </text>
          <text x="205" y="321" fill={C.muted} fontFamily={FONT_MONO} fontSize="10.5">
            TRACKER: <tspan fill={C.ink}>BYTETRACK</tspan>
          </text>
          <text x="392" y="321" fill={C.muted} fontFamily={FONT_MONO} fontSize="10.5">
            DEDUP: <tspan fill={C.star}>SQLITE ID SET</tspan>
          </text>
        </svg>
      );

    case 'vyomikx':
      return (
        <svg viewBox="0 0 640 360" className="h-full w-full" role="img" aria-label="VyomikX outreach platform and robotics constellation visual">
          <rect width="640" height="360" fill={C.bg} />
          <circle cx="320" cy="180" r="128" fill="none" stroke={C.accent} strokeOpacity="0.2" strokeDasharray="4 6" />
          <circle cx="320" cy="180" r="82" fill="none" stroke={C.stroke} />
          <line x1="168" y1="226" x2="320" y2="118" stroke={C.accent} strokeOpacity="0.45" strokeWidth="1.4" />
          <line x1="320" y1="118" x2="472" y2="226" stroke={C.accent} strokeOpacity="0.45" strokeWidth="1.4" />
          <line x1="168" y1="226" x2="472" y2="226" stroke={C.star} strokeOpacity="0.4" strokeWidth="1.2" strokeDasharray="5 5" />

          <g transform="translate(106,162)">
            <rect width="124" height="106" rx="14" fill={C.panel} stroke={C.stroke} />
            <path d="M28 84 L96 84" stroke={C.muted} strokeWidth="3" strokeLinecap="round" />
            <path d="M52 84 L52 60 L78 36 L98 46" fill="none" stroke={C.accent} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="52" cy="60" r="4.5" fill={C.star} />
            <circle cx="78" cy="36" r="4.5" fill={C.star} />
            <circle cx="98" cy="46" r="3.5" fill={C.ink} />
            <text x="62" y="98" textAnchor="middle" fill={C.muted} fontFamily={FONT_MONO} fontSize="8.5">
              5/6-DOF ARM
            </text>
          </g>

          <g transform="translate(230,52)">
            <rect width="180" height="102" rx="14" fill={C.panel} stroke={C.accent} strokeOpacity="0.6" />
            <circle cx="18" cy="18" r="3" fill={C.star} />
            <circle cx="30" cy="18" r="3" fill={C.muted} />
            <circle cx="42" cy="18" r="3" fill={C.muted} />
            <text x="90" y="54" textAnchor="middle" fill={C.ink} fontFamily={FONT_DISPLAY} fontSize="22" fontWeight="700">
              vyomikx.in
            </text>
            <text x="90" y="76" textAnchor="middle" fill={C.accent} fontFamily={FONT_MONO} fontSize="9.5" letterSpacing="1">
              NEXT.JS · OPEN HARDWARE
            </text>
          </g>

          <g transform="translate(410,162)">
            <rect width="124" height="106" rx="14" fill={C.panel} stroke={C.stroke} />
            <line x1="34" y1="30" x2="90" y2="74" stroke={C.muted} strokeWidth="2.5" />
            <line x1="90" y1="30" x2="34" y2="74" stroke={C.muted} strokeWidth="2.5" />
            <rect x="52" y="42" width="20" height="20" rx="5" fill={C.sub} stroke={C.accent} strokeWidth="1.5" />
            {[
              [34, 30],
              [90, 30],
              [34, 74],
              [90, 74],
            ].map(([cx, cy], i) => (
              <g key={i}>
                <circle cx={cx} cy={cy} r="12" fill={C.accentSoft} stroke={C.accent} strokeOpacity="0.7" strokeWidth="1.2" />
                <circle cx={cx} cy={cy} r="2.5" fill={C.star} />
              </g>
            ))}
            <text x="62" y="98" textAnchor="middle" fill={C.muted} fontFamily={FONT_MONO} fontSize="8.5">
              F450 QUAD
            </text>
          </g>

          <rect x="206" y="294" width="228" height="36" rx="18" fill={C.panel} stroke={C.star} strokeOpacity="0.5" />
          <text x="320" y="316" textAnchor="middle" fill={C.star} fontFamily={FONT_MONO} fontSize="10.5" letterSpacing="1">
            100+ STUDENTS MENTORED · AMU
          </text>
        </svg>
      );

    case 'h2s':
      return (
        <svg viewBox="0 0 640 360" className="h-full w-full" role="img" aria-label="Passive colorimetric H2S wristband to phone photo to AI exposure estimate diagram">
          <rect width="640" height="360" fill={C.bg} />
          <line x1="196" y1="176" x2="238" y2="176" stroke={C.accent} strokeWidth="2" strokeDasharray="4 4" />
          <line x1="402" y1="176" x2="444" y2="176" stroke={C.accent} strokeWidth="2" strokeDasharray="4 4" />
          <polygon points="236,170 246,176 236,182" fill={C.accent} />
          <polygon points="442,170 452,176 442,182" fill={C.accent} />

          <g transform="translate(44,86)">
            <rect width="152" height="180" rx="16" fill={C.panel} stroke={C.stroke} />
            <text x="76" y="28" textAnchor="middle" fill={C.muted} fontFamily={FONT_MONO} fontSize="9.5">
              01 · WRISTBAND
            </text>
            <rect x="24" y="66" width="104" height="44" rx="22" fill={C.sub} stroke={C.accent} strokeOpacity="0.45" />
            <rect x="52" y="54" width="48" height="68" rx="8" fill={C.bg} stroke={C.stroke} />
            <rect x="58" y="60" width="16" height="10" rx="2" fill={C.ink} />
            <rect x="78" y="60" width="16" height="10" rx="2" fill={C.muted} />
            <rect x="58" y="75" width="36" height="26" rx="4" fill={C.star} fillOpacity="0.82" />
            <text x="76" y="92" textAnchor="middle" fill={C.accentInk} fontFamily={FONT_MONO} fontSize="8" fontWeight="700">
              H₂S
            </text>
            <text x="76" y="152" textAnchor="middle" fill={C.ink} fontFamily={FONT_MONO} fontSize="9">
              PASSIVE STRIP
            </text>
          </g>

          <g transform="translate(244,86)">
            <rect width="158" height="180" rx="16" fill={C.panel} stroke={C.accent} strokeOpacity="0.55" />
            <text x="79" y="28" textAnchor="middle" fill={C.accent} fontFamily={FONT_MONO} fontSize="9.5">
              02 · CALIBRATE
            </text>
            <rect x="38" y="48" width="82" height="92" rx="10" fill={C.bg} stroke={C.accent} strokeOpacity="0.45" />
            <path d="M46 66 V56 H56 M102 56 H112 V66 M46 122 V132 H56 M102 132 H112 V122" fill="none" stroke={C.accent} strokeWidth="1.8" />
            <rect x="54" y="78" width="14" height="32" rx="3" fill={C.ink} fillOpacity="0.85" />
            <rect x="72" y="78" width="14" height="32" rx="3" fill={C.star} fillOpacity="0.55" />
            <rect x="90" y="78" width="14" height="32" rx="3" fill={C.star} fillOpacity="0.95" />
            <text x="79" y="160" textAnchor="middle" fill={C.ink} fontFamily={FONT_MONO} fontSize="9">
              REF PATCH + ΔE
            </text>
          </g>

          <g transform="translate(450,86)">
            <rect width="146" height="180" rx="16" fill={C.panel} stroke={C.star} strokeOpacity="0.55" />
            <text x="73" y="28" textAnchor="middle" fill={C.star} fontFamily={FONT_MONO} fontSize="9.5">
              03 · ESTIMATE
            </text>
            <polyline points="26,120 48,112 72,96 98,74 120,62" fill="none" stroke={C.accent} strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="98" cy="74" r="5" fill={C.star} />
            <line x1="26" y1="120" x2="122" y2="120" stroke={C.stroke} />
            <line x1="26" y1="54" x2="26" y2="120" stroke={C.stroke} />
            <text x="73" y="150" textAnchor="middle" fill={C.ink} fontFamily={FONT_DISPLAY} fontSize="14" fontWeight="600">
              Exposure Band
            </text>
            <text x="73" y="166" textAnchor="middle" fill={C.muted} fontFamily={FONT_MONO} fontSize="8.5">
              SIH 2026 · PS 26118
            </text>
          </g>

          <text x="320" y="316" textAnchor="middle" fill={C.muted} fontFamily={FONT_MONO} fontSize="10" letterSpacing="1">
            MRPL · PASSIVE COLORIMETRIC CONCEPT WORKFLOW
          </text>
        </svg>
      );

    case 'mandi':
      return (
        <svg viewBox="0 0 640 360" className="h-full w-full" role="img" aria-label="Mandi Saathi dual-lane queue workflow for farmers and mandi officials">
          <rect width="640" height="360" fill={C.bg} />
          <rect x="40" y="64" width="560" height="104" rx="16" fill={C.panel} stroke={C.accent} strokeOpacity="0.4" />
          <text x="64" y="92" fill={C.accent} fontFamily={FONT_MONO} fontSize="10" letterSpacing="1">
            FARMER LANE · MOBILE TOKEN
          </text>
          {['01 SLOT', '02 TOKEN #42', '03 LIVE QUEUE', '04 BAY ALERT'].map((label, i) => (
            <g key={label} transform={`translate(${64 + i * 130}, 108)`}>
              <rect width="108" height="42" rx="10" fill={i === 3 ? C.starSoft : C.sub} stroke={i === 3 ? C.star : C.stroke} />
              <text x="54" y="25" textAnchor="middle" fill={i === 3 ? C.star : C.ink} fontFamily={FONT_MONO} fontSize="9.5">
                {label}
              </text>
              {i < 3 && <line x1="108" y1="21" x2="128" y2="21" stroke={C.accent} strokeWidth="1.5" strokeDasharray="3 3" />}
            </g>
          ))}

          <line x1="320" y1="168" x2="320" y2="196" stroke={C.star} strokeWidth="2" strokeDasharray="4 3" />

          <rect x="40" y="196" width="560" height="104" rx="16" fill={C.panel} stroke={C.stroke} />
          <text x="64" y="224" fill={C.star} fontFamily={FONT_MONO} fontSize="10" letterSpacing="1">
            OFFICIAL CONSOLE · YARD CONTROL
          </text>
          {['CHECK IN', 'ASSIGN BAY', 'WEIGHBRIDGE', 'COMPLETE'].map((label, i) => (
            <g key={label} transform={`translate(${64 + i * 130}, 240)`}>
              <rect width="108" height="42" rx="10" fill={i === 1 ? C.accentSoft : C.sub} stroke={i === 1 ? C.accent : C.stroke} />
              <text x="54" y="25" textAnchor="middle" fill={i === 1 ? C.accent : C.ink} fontFamily={FONT_MONO} fontSize="9.5">
                {label}
              </text>
              {i < 3 && <line x1="108" y1="21" x2="128" y2="21" stroke={C.muted} strokeWidth="1.5" />}
            </g>
          ))}

          <text x="320" y="330" textAnchor="middle" fill={C.muted} fontFamily={FONT_MONO} fontSize="10" letterSpacing="1">
            SIH 2026 · PS 26032 · MINISTRY OF CONSUMER AFFAIRS
          </text>
        </svg>
      );

    case 'osteo':
      return (
        <svg viewBox="0 0 640 360" className="h-full w-full" role="img" aria-label="Osteo_Optix medical imaging screening triage pipeline diagram">
          <rect width="640" height="360" fill={C.bg} />
          <g transform="translate(54,68)">
            <rect width="166" height="214" rx="14" fill={C.panel} stroke={C.accent} strokeOpacity="0.45" />
            <rect x="18" y="18" width="130" height="148" rx="8" fill={C.bg} stroke={C.stroke} />
            <path d="M83 42 C72 42 66 50 72 60 L72 126 C66 136 72 146 83 146 C94 146 100 136 94 126 L94 60 C100 50 94 42 83 42 Z" fill={C.sub} stroke={C.muted} strokeWidth="1.5" />
            <rect x="60" y="72" width="46" height="40" rx="6" fill={C.starSoft} stroke={C.star} strokeWidth="1.5" strokeDasharray="4 3" />
            <text x="83" y="191" textAnchor="middle" fill={C.muted} fontFamily={FONT_MONO} fontSize="9.5">
              ROI SCREENING VIEW
            </text>
          </g>

          {[
            { y: 78, idx: '01', title: 'Quality & Crop Gate', note: 'Orientation · brightness check', color: C.accent },
            { y: 146, idx: '02', title: 'Feature Extraction', note: 'PyTorch screening backbone', color: C.accent },
            { y: 214, idx: '03', title: 'Clinician Review Card', note: 'Overlay + uncertainty flag', color: C.star },
          ].map((node) => (
            <g key={node.idx} transform={`translate(274, ${node.y})`}>
              <line x1="-52" y1="28" x2="0" y2="28" stroke={node.color} strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="4 4" />
              <rect width="312" height="54" rx="12" fill={C.panel} stroke={node.color} strokeOpacity="0.45" />
              <text x="20" y="32" fill={node.color} fontFamily={FONT_MONO} fontSize="11">
                {node.idx}
              </text>
              <text x="52" y="26" fill={C.ink} fontFamily={FONT_DISPLAY} fontSize="15" fontWeight="600">
                {node.title}
              </text>
              <text x="52" y="42" fill={C.muted} fontFamily={FONT_MONO} fontSize="9">
                {node.note}
              </text>
            </g>
          ))}
          <text x="320" y="324" textAnchor="middle" fill={C.muted} fontFamily={FONT_MONO} fontSize="10" letterSpacing="1">
            SIH 2026 · PS 26004 · HUMAN-IN-THE-LOOP TRIAGE
          </text>
        </svg>
      );

    case 'balancing':
      return (
        <svg viewBox="0 0 640 360" className="h-full w-full" role="img" aria-label="Two-wheel self-balancing robot PID control loop schematic">
          <rect width="640" height="360" fill={C.bg} />
          <g transform="translate(88,68)">
            <line x1="16" y1="196" x2="176" y2="196" stroke={C.muted} strokeOpacity="0.4" strokeWidth="2" />
            <line x1="96" y1="164" x2="118" y2="54" stroke={C.accent} strokeWidth="4" strokeLinecap="round" />
            <line x1="96" y1="164" x2="96" y2="48" stroke={C.stroke} strokeDasharray="5 5" />
            <rect x="88" y="88" width="46" height="22" rx="5" fill={C.sub} stroke={C.star} strokeWidth="1.5" transform="rotate(-11 111 99)" />
            <circle cx="118" cy="54" r="6" fill={C.star} />
            <circle cx="96" cy="166" r="28" fill={C.panel} stroke={C.accent} strokeWidth="3" />
            <circle cx="96" cy="166" r="8" fill={C.ink} />
            <text x="96" y="226" textAnchor="middle" fill={C.muted} fontFamily={FONT_MONO} fontSize="10">
              θ ERROR → 0°
            </text>
          </g>

          <g transform="translate(300,90)">
            <rect x="0" y="0" width="126" height="52" rx="10" fill={C.panel} stroke={C.star} strokeOpacity="0.55" />
            <text x="63" y="23" textAnchor="middle" fill={C.star} fontFamily={FONT_MONO} fontSize="9.5">
              MPU6050 IMU
            </text>
            <text x="63" y="39" textAnchor="middle" fill={C.muted} fontFamily={FONT_MONO} fontSize="8.5">
              Gyro + Accel
            </text>

            <rect x="158" y="0" width="126" height="52" rx="10" fill={C.panel} stroke={C.accent} strokeOpacity="0.55" />
            <text x="221" y="23" textAnchor="middle" fill={C.accent} fontFamily={FONT_MONO} fontSize="9.5">
              COMP. FILTER
            </text>
            <text x="221" y="39" textAnchor="middle" fill={C.muted} fontFamily={FONT_MONO} fontSize="8.5">
              0.98·G + 0.02·A
            </text>

            <rect x="158" y="96" width="126" height="52" rx="10" fill={C.panel} stroke={C.accent} strokeOpacity="0.55" />
            <text x="221" y="119" textAnchor="middle" fill={C.ink} fontFamily={FONT_MONO} fontSize="9.5">
              PID LAW
            </text>
            <text x="221" y="135" textAnchor="middle" fill={C.muted} fontFamily={FONT_MONO} fontSize="8.5">
              Kp·e + Ki∫e + Kd·ė
            </text>

            <rect x="0" y="96" width="126" height="52" rx="10" fill={C.panel} stroke={C.stroke} />
            <text x="63" y="119" textAnchor="middle" fill={C.ink} fontFamily={FONT_MONO} fontSize="9.5">
              DC MOTORS
            </text>
            <text x="63" y="135" textAnchor="middle" fill={C.muted} fontFamily={FONT_MONO} fontSize="8.5">
              PWM + Deadzone
            </text>

            <line x1="126" y1="26" x2="158" y2="26" stroke={C.accent} strokeWidth="1.8" />
            <line x1="221" y1="52" x2="221" y2="96" stroke={C.accent} strokeWidth="1.8" />
            <line x1="158" y1="122" x2="126" y2="122" stroke={C.accent} strokeWidth="1.8" />
            <line x1="63" y1="96" x2="63" y2="52" stroke={C.star} strokeWidth="1.5" strokeDasharray="4 4" />
          </g>
          <text x="320" y="324" textAnchor="middle" fill={C.muted} fontFamily={FONT_MONO} fontSize="10" letterSpacing="1">
            ARDUINO · I²C SENSOR FUSION · REAL-TIME CONTROL
          </text>
        </svg>
      );

    case 'trackself':
      return (
        <svg viewBox="0 0 640 360" className="h-full w-full" role="img" aria-label="TrackSelf role-based student performance dashboard architecture">
          <rect width="640" height="360" fill={C.bg} />
          {[
            { x: 64, label: 'STUDENT', desc: 'Progress & Scores', color: C.accent },
            { x: 244, label: 'TEACHER', desc: 'Batch Evaluation', color: C.star },
            { x: 424, label: 'ADMIN', desc: 'Cohorts & Auth', color: C.accent },
          ].map((role) => (
            <g key={role.label} transform={`translate(${role.x}, 68)`}>
              <rect width="152" height="106" rx="14" fill={C.panel} stroke={role.color} strokeOpacity="0.45" />
              <circle cx="24" cy="28" r="5" fill={role.color} />
              <text x="38" y="32" fill={role.color} fontFamily={FONT_MONO} fontSize="10">
                {role.label}
              </text>
              <text x="20" y="64" fill={C.ink} fontFamily={FONT_DISPLAY} fontSize="14" fontWeight="600">
                Portal View
              </text>
              <text x="20" y="84" fill={C.muted} fontFamily={FONT_MONO} fontSize="9">
                {role.desc}
              </text>
              <line x1="76" y1="106" x2="76" y2="146" stroke={C.accent} strokeOpacity="0.4" strokeWidth="1.5" strokeDasharray="4 4" />
            </g>
          ))}

          <rect x="64" y="214" width="512" height="68" rx="14" fill={C.panel} stroke={C.stroke} />
          <text x="320" y="244" textAnchor="middle" fill={C.ink} fontFamily={FONT_DISPLAY} fontSize="17" fontWeight="600">
            PHP Session RBAC  ·  Normalized MySQL Schema
          </text>
          <text x="320" y="265" textAnchor="middle" fill={C.muted} fontFamily={FONT_MONO} fontSize="9.5" letterSpacing="1">
            COHORTS  ·  ASSESSMENTS  ·  SERVER-SIDE ACCESS GUARDS
          </text>
          <text x="320" y="322" textAnchor="middle" fill={C.muted} fontFamily={FONT_MONO} fontSize="10" letterSpacing="1">
            TRACKSELF · FULL-STACK WEB APPLICATION
          </text>
        </svg>
      );
  }
}

const FLOW_STEPS: Record<DiagramKind, { label: string; sub: string; highlight?: boolean }[]> = {
  conveyor: [
    { label: 'Video / RTSP / WS', sub: 'Backpressure queue' },
    { label: 'YOLO Detection', sub: 'ROI polygon crop' },
    { label: 'ByteTrack IDs', sub: 'Cross-frame tracking' },
    { label: 'SQLite Counter', sub: 'Deduplicated +1', highlight: true },
  ],
  vyomikx: [
    { label: 'Open-Hardware Rigs', sub: 'Arm & F450 Quad' },
    { label: 'Flask-SocketIO', sub: 'Local live telemetry' },
    { label: 'vyomikx.in Platform', sub: 'Next.js + Tailwind', highlight: true },
    { label: 'School Outreach', sub: '100+ mentored' },
  ],
  h2s: [
    { label: 'Passive Wristband', sub: 'Reactive H₂S strip' },
    { label: 'Phone Photo', sub: 'Reference color ring' },
    { label: 'OpenCV Normalize', sub: 'White balance / ΔE' },
    { label: 'Exposure Model', sub: 'Cumulative band', highlight: true },
  ],
  mandi: [
    { label: 'Farmer Slot Booking', sub: 'Low-bandwidth web' },
    { label: 'Digital Token', sub: 'Queue position state' },
    { label: 'Official Console', sub: 'Check-in & bay pick', highlight: true },
    { label: 'Weighbridge Clear', sub: 'Throughput log' },
  ],
  osteo: [
    { label: 'Scan Upload', sub: 'Format check' },
    { label: 'Preprocessing', sub: 'Crop & normalization' },
    { label: 'Screening Model', sub: 'Saliency map output' },
    { label: 'Clinician Review', sub: 'Human-in-the-loop', highlight: true },
  ],
  balancing: [
    { label: 'MPU6050 IMU', sub: 'I²C accel + gyro' },
    { label: 'Complementary Filter', sub: 'Noise-free pitch θ' },
    { label: 'PID Controller', sub: 'Kp / Ki / Kd loop', highlight: true },
    { label: 'Motor Driver', sub: 'PWM + deadzone map' },
  ],
  trackself: [
    { label: 'Auth Session', sub: 'Role verification' },
    { label: 'RBAC Guard', sub: 'Scoped route checks', highlight: true },
    { label: 'Role Dashboards', sub: 'Student/Staff/Admin' },
    { label: 'MySQL Store', sub: 'Normalized tables' },
  ],
};

export function ProjectDiagram({ kind, mode = 'cover', className = '' }: ProjectDiagramProps) {
  if (mode === 'cover') {
    return (
      <div style={{ backgroundColor: C.bg }} className={`overflow-hidden ${className}`}>
        <CoverSvg kind={kind} />
      </div>
    );
  }

  const steps = FLOW_STEPS[kind];
  return (
    <div className={`blueprint-grid rounded-2xl border border-line bg-surface p-5 md:p-7 ${className}`}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step, idx) => (
          <div
            key={step.label}
            className={`relative flex flex-col justify-between rounded-xl border bg-bg/95 p-4 ${
              step.highlight ? 'border-star-border' : 'border-accent-border'
            }`}
          >
            <span className={`font-mono text-[10px] uppercase tracking-[0.08em] ${step.highlight ? 'text-star' : 'text-accent'}`}>
              0{idx + 1} / Step
            </span>
            <p className="mt-2 font-display text-base font-semibold text-ink">{step.label}</p>
            <p className="mt-1 font-mono text-[11px] text-muted">{step.sub}</p>
            {idx < steps.length - 1 && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 -right-3 hidden -translate-y-1/2 font-mono text-xs text-accent lg:block"
              >
                →
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
