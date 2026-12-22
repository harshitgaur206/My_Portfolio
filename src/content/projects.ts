export type ProjectCategory = 'AI/ML' | 'Hardware' | 'Web';
export type ProjectStatus = 'Completed' | 'In progress';
export type DiagramKind =
  | 'conveyor'
  | 'vyomikx'
  | 'h2s'
  | 'mandi'
  | 'osteo'
  | 'trackself'
  | 'balancing';

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectLinkSet {
  github?: string;
  demo?: string;
}

export interface Project {
  slug: string;
  title: string;
  shortTitle: string;
  summary: string;
  role: string;
  timeframe: string;
  year: string;
  status: ProjectStatus;
  featured: boolean;
  order: number;
  categories: ProjectCategory[];
  tags: string[]; // 3 concise display tags for cards
  links: ProjectLinkSet;
  diagram: DiagramKind;
  /** Constellation Sky View normalized coordinates (0..100) */
  starPos: { x: number; y: number };
  starHighlight?: boolean;
  caseStudy: {
    problem: string[];
    approach: string[];
    approachCaption: string;
    buildDetails: { label: string; value: string }[];
    aiCollaborationNote?: string;
    results: string[];
    metrics: ProjectMetric[];
    challenges: { issue: string; fix: string }[];
    learned: string;
    nextSteps: string[];
  };
}

export const PROJECTS: Project[] = [
  {
    slug: 'oe-conveyor-belt',
    title: 'OE Conveyor Belt — Cement Bag Detection & Counting',
    shortTitle: 'OE Conveyor Belt',
    summary: 'Real-time YOLO + ByteTrack counting pipeline with WebSocket/RTSP streams, ROI tuning, and SQLite deduplication.',
    role: 'AI R&D Intern · OptiExacta Labs LLP (model pipeline & full-stack dashboard)',
    timeframe: 'Jul 2026 – Oct 2026',
    year: '2026',
    status: 'Completed',
    featured: true,
    order: 1,
    categories: ['AI/ML', 'Web'],
    tags: ['Computer Vision', 'FastAPI', 'Next.js'],
    links: {
      github: 'https://github.com/harshitgaur206/OE_Conveyor_Belt_Project',
    },
    diagram: 'conveyor',
    starPos: { x: 24, y: 28 },
    starHighlight: true,
    caseStudy: {
      problem: [
        'Counting cement bags manually on moving plant conveyors is error-prone during high-throughput shifts and poor lighting. Simple frame-by-frame object detectors double-count every bag as it travels across the camera view, and transient occlusions make naive trackers reset IDs.',
        'The team needed one operational dashboard that could handle uploaded test images, recorded MP4 videos, browser webcams, and industrial RTSP cameras without stalling under slow clients or losing count state between runs.',
      ],
      approach: [
        'I built a FastAPI inference backend running Ultralytics YOLO paired with ByteTrack so every bag receives a persistent tracker ID across consecutive frames. Operators configure an ROI polygon, confidence threshold, and virtual counting line straight from the Next.js/TypeScript UI.',
        'Instead of counting raw detections, the crossing engine tracks each ID’s signed side relative to the counting line and writes confirmed crossings to SQLite. That guarantees one physical bag triggers one increment even if the ID flickers briefly or a stream reconnects.',
      ],
      approachCaption: 'End-to-end live-stream ingestion, ByteTrack persistence, and deduplicated line-crossing count architecture.',
      buildDetails: [
        { label: 'ML & Vision', value: 'PyTorch, Ultralytics YOLO, ByteTrack, OpenCV, FFmpeg' },
        { label: 'Backend & Streaming', value: 'FastAPI, WebSockets (frame backpressure), RTSP auto-reconnect' },
        { label: 'Frontend', value: 'Next.js, TypeScript — ROI editor, confidence controls, live counts' },
        { label: 'Persistence', value: 'SQLite event & session store eliminating duplicate tracker-ID counts' },
      ],
      aiCollaborationNote:
        'AI coding assistants accelerated boilerplate scaffolding and UI iteration during the internship; I personally designed the counting logic, WebSocket backpressure behavior, RTSP reconnect loop, SQLite deduplication, and end-to-end testing across image, video, and live feeds.',
      results: [
        'Delivered a working multi-source dashboard supporting image inference, annotated video export (OpenCV + FFmpeg), browser-camera WebSocket streams, and RTSP camera ingestion.',
        'Verified zero duplicate increments on re-crossing ID test cases using the SQLite-backed crossing registry.',
        'Note: plant-specific precision/recall benchmarks remain internal to the internship dataset, so no public accuracy percentage is claimed here.',
      ],
      metrics: [
        { label: 'Input Modes', value: '4 (Img/Vid/WS/RTSP)' },
        { label: 'ID Deduplication', value: 'SQLite Persisted' },
        { label: 'Stream Safety', value: 'Backpressure + Reconnect' },
      ],
      challenges: [
        {
          issue: 'Browser webcam frames piled up faster than inference could drain them, causing progressive latency lag.',
          fix: 'Added explicit frame backpressure on the WebSocket loop so the server drops stale frames and always infers on the freshest frame available.',
        },
        {
          issue: 'RTSP streams dropped unexpectedly on unstable network links and killed the worker loop.',
          fix: 'Wrapped ingestion in an auto-reconnect loop with clean teardown and preserved counting-line state in SQLite.',
        },
      ],
      learned:
        'Real-world computer vision breaks in the plumbing around the model, not just in model weights. Stream backpressure, persistent state, and clear operator controls mattered just as much as YOLO detection quality.',
      nextSteps: [
        'Add TensorRT / ONNX FP16 export benchmarking for edge Jetson deployment.',
        'Support multi-line bidirectional counting (loading vs. unloading bays) and CSV shift exports.',
        'Build a public synthetic demo clip with side-by-side raw vs. annotated frames.',
      ],
    },
  },
  {
    slug: 'vyomikx',
    title: 'VyomikX — Technology & Robotics Outreach Platform',
    shortTitle: 'VyomikX',
    summary: 'Full-stack platform for AMU’s student robotics outreach movement, open-hardware builds, and 100+ mentored students.',
    role: 'Software & Web Architecture Lead · ZHCET, AMU',
    timeframe: '2025 – Present',
    year: '2026',
    status: 'Completed',
    featured: true,
    order: 2,
    categories: ['Web', 'Hardware'],
    tags: ['Next.js', 'Robotics', 'Open Hardware'],
    links: {
      demo: 'https://vyomikx.in/',
      github: 'https://github.com/harshitgaur206/VyomikX_Website_V2',
    },
    diagram: 'vyomikx',
    starPos: { x: 46, y: 20 },
    starHighlight: true,
    caseStudy: {
      problem: [
        'VyomikX is a student-led robotics outreach movement at ZHCET, AMU bringing hands-on hardware to school students. Projects, session logs, and build instructions were scattered across chats and drives, making it hard for new volunteers or visiting students to reproduce a build.',
        'We needed a fast, live public home for the movement alongside working open-hardware demonstrators that students could see and understand during outreach visits.',
      ],
      approach: [
        'I architected and deployed vyomikx.in using Next.js, TypeScript, and Tailwind CSS on Vercel, structured to showcase outreach impact, team initiatives, and open-hardware documentation cleanly on both desktop and mobile.',
        'On the hardware side, I contributed to a 6-DOF/5-DOF teach-repeat robotic arm controlled via OpenCV hand tracking and Flask-SocketIO, plus an F450 quadcopter build used during demonstrations.',
      ],
      approachCaption: 'VyomikX splits cleanly into a static-fast public platform and live workshop hardware demos.',
      buildDetails: [
        { label: 'Web Platform', value: 'Next.js, TypeScript, Tailwind CSS, Vercel (vyomikx.in)' },
        { label: 'Robotic Arm Stack', value: 'OpenCV hand tracking, Flask-SocketIO, servo actuation (6-DOF / 5-DOF)' },
        { label: 'Aerial Build', value: 'F450 quadcopter frame, flight controller calibration & safety demos' },
        { label: 'Outreach Reach', value: '100+ school students mentored across multiple campus/school visits' },
      ],
      results: [
        'Shipped and maintain the live production site at vyomikx.in with public GitHub source.',
        'Helped mentor 100+ school students across hands-on robotics outreach sessions.',
        'Demonstrated live hand-tracked teach-repeat motion on the robotic arm rig.',
      ],
      metrics: [
        { label: 'Students Mentored', value: '100+' },
        { label: 'Live Platform', value: 'vyomikx.in' },
        { label: 'Arm Variants', value: '5-DOF / 6-DOF' },
      ],
      challenges: [
        {
          issue: 'School outreach venues rarely have reliable Wi-Fi, so live documentation and robot demos had to tolerate choppy links.',
          fix: 'Kept the website lightweight with zero heavy runtime assets and ran Flask-SocketIO arm telemetry locally over hotspot/LAN.',
        },
        {
          issue: 'Raw hand-landmark streams jittered enough to make low-cost servos buzz.',
          fix: 'Added smoothing and deadzone clamping before converting landmark positions into joint angle targets.',
        },
      ],
      learned:
        'Explaining kinematics and code to school students exposes every fuzzy assumption you have. Keeping both the site architecture and hardware docs simple made onboarding new student builders far faster.',
      nextSteps: [
        'Publish reproducible BOM tables and wiring diagrams for every VyomikX build directly on vyomikx.in.',
        'Add inverse-kinematics waypoint recording and replay smoothing to the robotic arm controller.',
      ],
    },
  },
  {
    slug: 'h2s-dosimeter',
    title: 'H2S Passive Colorimetric Dosimeter (SIH 26118)',
    shortTitle: 'H2S Dosimeter',
    summary: 'Passive colorimetric wristband paired with smartphone image calibration and AI exposure quantification for MRPL.',
    role: 'Team Member · Software, Color-Calibration & AI Pipeline',
    timeframe: 'Smart India Hackathon 2026',
    year: '2026',
    status: 'In progress',
    featured: true,
    order: 3,
    categories: ['AI/ML', 'Hardware'],
    tags: ['SIH 26118', 'Colorimetry', 'Computer Vision'],
    links: {},
    diagram: 'h2s',
    starPos: { x: 68, y: 34 },
    caseStudy: {
      problem: [
        'Workers around refineries and wastewater facilities face cumulative hydrogen sulfide (H₂S) exposure risks. Electronic personal gas monitors are expensive to issue at scale, need charging, and require routine sensor calibration.',
        'MRPL’s SIH 2026 problem statement (PS 26118) asked for a low-cost passive approach to track cumulative exposure reliably without turning every worker into an instrumentation technician.',
      ],
      approach: [
        'The proposed workflow pairs a passive colorimetric wristband (a chemically sensitive strip that darkens proportionally to cumulative H₂S exposure) with a smartphone capture and AI quantification app.',
        'Because phone cameras vary wildly under indoor vs. sunlight illumination, the wristband card includes printed reference color patches around the reactive strip. The app crops both patches and strip, normalizes white balance and lighting in CIELAB/HSV space, and maps corrected color shift to an estimated cumulative ppm-hour exposure band.',
      ],
      approachCaption: 'Passive wristband → reference-patch lighting normalization → AI exposure estimation pipeline.',
      buildDetails: [
        { label: 'Problem Statement', value: 'SIH 2026 · PS 26118 (MRPL)' },
        { label: 'Sensing Concept', value: 'Passive colorimetric strip + printed white-balance reference ring' },
        { label: 'Vision Pipeline', value: 'OpenCV perspective crop, patch illumination correction, color-space features' },
        { label: 'Quantification', value: 'Regression calibration curve mapping ΔE / HSV shifts to exposure estimate' },
      ],
      results: [
        'Submitted concept architecture and end-to-end digital quantification workflow for SIH 2026 (PS 26118).',
        'Current stage is Submitted / prototype design — physical gas-chamber calibration curves have not yet been published, so no accuracy numbers are claimed here.',
      ],
      metrics: [
        { label: 'SIH Statement', value: 'PS 26118' },
        { label: 'Organisation', value: 'MRPL' },
        { label: 'Stage', value: 'Submitted' },
      ],
      challenges: [
        {
          issue: 'Identical strip colors appear drastically warmer or cooler across different Android cameras and refinery sodium lights.',
          fix: 'Anchored every reading to co-planar reference patches printed beside the active strip to normalize exposure before color extraction.',
        },
        {
          issue: 'Glare and shadow gradients across curved wrist surfaces distort RGB averages.',
          fix: 'Added specular highlight masking and flat-card alignment prompts during photo capture.',
        },
      ],
      learned:
        'For field colorimetric AI, optical calibration matters ten times more than throwing a giant neural net at raw photos. Controlling capture geometry and lighting solves most of the variance up front.',
      nextSteps: [
        'Run controlled lab exposure calibration across known H₂S concentrations once safe chamber access is available.',
        'Package the OpenCV calibration and inference step to run fully offline on low-end Android phones.',
      ],
    },
  },
  {
    slug: 'mandi-saathi',
    title: 'Mandi Saathi — Queue & Slot Orchestration (SIH 26032)',
    shortTitle: 'Mandi Saathi',
    summary: 'Dual-lane digital token and bay-scheduling workflow reducing farm-gate congestion for farmers and mandi officials.',
    role: 'Team Member · Product Flow, UX & System Design',
    timeframe: 'Smart India Hackathon 2026',
    year: '2026',
    status: 'In progress',
    featured: true,
    order: 4,
    categories: ['Web'],
    tags: ['SIH 26032', 'Systems UX', 'Web App'],
    links: {},
    diagram: 'mandi',
    starPos: { x: 80, y: 62 },
    caseStudy: {
      problem: [
        'During peak harvest weeks, farmers arrive at procurement mandis without visibility into bay wait times, leading to overnight queues, spoiled produce, and tense bottlenecks at entry gates.',
        'Mandi officials simultaneously juggle manual paper registers, weighing-bridge scheduling, and priority disputes without a live operational view of yard capacity.',
      ],
      approach: [
        'Designed Mandi Saathi around two distinct, low-friction flows for Ministry of Consumer Affairs problem statement PS 26032: a mobile-friendly farmer token flow (slot booking, live queue position, bay SMS/alert status) and an official console (check-in verification, dynamic bay assignment, bottleneck override).',
        'Kept inputs minimal and icon-supported so farmers on budget phones or poor 3G connections can see their current status without scrolling through dense tables.',
      ],
      approachCaption: 'Dual-lane workflow synchronizing farmer token arrival slots with live mandi weighing-bay capacity.',
      buildDetails: [
        { label: 'Problem Statement', value: 'SIH 2026 · PS 26032 (Ministry of Consumer Affairs)' },
        { label: 'Farmer Flow', value: 'Slot selection → digital token → live turn estimate → gate & bay alert' },
        { label: 'Official Flow', value: 'QR/token check-in → weighbridge allocation → stall resolution & throughput log' },
        { label: 'Design Constraints', value: 'Low-bandwidth mobile screens, large touch targets, multilingual-ready layout' },
      ],
      results: [
        'Submitted structured workflow architecture and clickable queue-flow design for SIH 2026 (PS 26032).',
        'Because this has not yet been piloted at a live mandi, no queue-time reduction percentage is claimed.',
      ],
      metrics: [
        { label: 'SIH Statement', value: 'PS 26032' },
        { label: 'Status', value: 'Submitted' },
        { label: 'Core Flows', value: 'Farmer + Official' },
      ],
      challenges: [
        {
          issue: 'Strict first-come-first-served queues stall when trucks arrive late or need re-weighing.',
          fix: 'Separated holding buffer slots from active bay assignment so officials can advance ready vehicles without losing latecomers’ place unfairly.',
        },
        {
          issue: 'Complex ERP-style dashboards slow down gate operators handling hundreds of slips per hour.',
          fix: 'Trimmed the operator screen down to three primary actions: Check In, Assign Bay, Complete.',
        },
      ],
      learned:
        'Public-infrastructure software succeeds on clarity under noisy, rushed conditions. Designing the failure states (late arrivals, offline fallback, dispute override) mattered more than polishing happy-path cards.',
      nextSteps: [
        'Build an interactive React prototype simulating a 200-vehicle peak harvest queue.',
        'Add Hindi/regional language string packs and printable slip fallback for offline gates.',
      ],
    },
  },
  {
    slug: 'osteo-optix',
    title: 'Osteo_Optix — Medical Imaging Screening Pipeline (SIH 26004)',
    shortTitle: 'Osteo_Optix',
    summary: 'Screening-oriented computer vision workflow structured around clinical imaging triage and explainable model outputs.',
    role: 'Team Member · Pipeline Architecture & ML Exploration',
    timeframe: 'Smart India Hackathon 2026',
    year: '2026',
    status: 'In progress',
    featured: false,
    order: 5,
    categories: ['AI/ML'],
    tags: ['SIH 26004', 'Medical CV', 'Python'],
    links: {},
    diagram: 'osteo',
    starPos: { x: 56, y: 74 },
    caseStudy: {
      problem: [
        'Early screening of bone-health anomalies is often delayed in district clinics where specialist radiologists are scarce and manual review backlogs grow quickly.',
        'SIH 2026 problem statement PS 26004 focused on building an accessible, transparent decision-support pipeline rather than a black-box diagnosis tool.',
      ],
      approach: [
        'Framed Osteo_Optix explicitly as a screening-support pipeline: image quality checks and normalization first, followed by region-of-interest extraction and feature classification paired with visual saliency cues so a clinician can inspect why a scan was flagged.',
        'Kept strict separation between triage assistance (ranking scans for review) and clinical diagnosis.',
      ],
      approachCaption: 'Quality-checked imaging intake, preprocessing, screening inference, and clinician-review handoff.',
      buildDetails: [
        { label: 'Problem Statement', value: 'SIH 2026 · PS 26004' },
        { label: 'Pipeline Stages', value: 'Upload check → normalization → model inference → visual overlay report' },
        { label: 'Focus Stack', value: 'Python, OpenCV, PyTorch, FastAPI prototype architecture' },
        { label: 'Safety Principle', value: 'Human-in-the-loop screening support, never autonomous diagnosis' },
      ],
      results: [
        'Submitted system architecture and screening pipeline proposal for SIH 2026 (PS 26004).',
        'No external clinical validation has been completed yet, so no sensitivity/specificity numbers are claimed here.',
      ],
      metrics: [
        { label: 'SIH Statement', value: 'PS 26004' },
        { label: 'Status', value: 'Submitted' },
        { label: 'Mode', value: 'Triage Assist' },
      ],
      challenges: [
        {
          issue: 'X-ray scans sourced from heterogeneous devices differ sharply in contrast, crop, and rotation.',
          fix: 'Placed explicit preprocessing validation (orientation, brightness range, border cropping) before any inference stage.',
        },
        {
          issue: 'Medical datasets suffer from class imbalance and dataset shift across hospitals.',
          fix: 'Flagged site-split validation and confidence abstention as mandatory requirements before interpreting predictions.',
        },
      ],
      learned:
        'Working near healthcare demands radical honesty about uncertainty. Knowing when a model should abstain and hand back to a clinician is just as important as training accuracy.',
      nextSteps: [
        'Benchmark baseline CNN vs. Vision Transformer backbones on a verified public dataset with strict patient-level splits.',
        'Publish a clean repository link and reproducible evaluation notebook once experiments wrap up.',
      ],
    },
  },
  {
    slug: 'self-balancing-robot',
    title: 'Two-Wheel Self-Balancing Robot',
    shortTitle: 'Self-Balancing Robot',
    summary: 'Arduino-powered inverted pendulum robot using MPU6050 IMU sensor fusion and iterative PID stabilization.',
    role: 'Solo Builder · Hardware, Firmware & Control Tuning',
    timeframe: '2025 – 2026',
    year: '2025',
    status: 'Completed',
    featured: false,
    order: 6,
    categories: ['Hardware'],
    tags: ['Arduino', 'MPU6050', 'PID Control'],
    links: {},
    diagram: 'balancing',
    starPos: { x: 20, y: 64 },
    caseStudy: {
      problem: [
        'An inverted pendulum on two wheels is naturally unstable—the instant its center of mass drifts past the axle, gravity accelerates it to the floor. Building one from scratch is one of the best ways to turn abstract control theory into physical intuition.',
        'I wanted autonomous upright balance using low-cost off-the-shelf microcontroller parts without buying a pre-tuned kit.',
      ],
      approach: [
        'Integrated an Arduino microcontroller with an MPU6050 6-axis IMU (accelerometer + gyroscope) and a dual H-bridge motor driver powering geared DC motors.',
        'Combined noisy short-term accelerometer tilt with drifting gyroscope rate via a complementary filter to estimate pitch angle cleanly inside a tight loop, then fed the angle error into a discrete PID controller driving motor PWM polarity and magnitude.',
      ],
      approachCaption: 'Closed-loop inverted pendulum controller: MPU6050 fusion → complementary filter → PID → motor PWM.',
      buildDetails: [
        { label: 'Controller', value: 'Arduino (C++ fixed-interval loop)' },
        { label: 'Sensing', value: 'MPU6050 6-axis IMU over I²C (accelerometer + gyro)' },
        { label: 'Actuation', value: 'Dual H-bridge motor driver + geared DC motors' },
        { label: 'Control Law', value: 'Complementary filter + iteratively tuned P / I / D gains' },
      ],
      results: [
        'Achieved autonomous upright stabilization and disturbance recovery through iterative PID tuning.',
        'Built reproducible hardware assembly and tuning notes that later fed into my VyomikX robotics mentoring.',
      ],
      metrics: [
        { label: 'IMU Sensor', value: 'MPU6050 6-Axis' },
        { label: 'Control Loop', value: 'PID Closed-Loop' },
        { label: 'Stabilization', value: 'Autonomous Upright' },
      ],
      challenges: [
        {
          issue: 'Vibration from DC gears polluted raw accelerometer tilt readings and caused rapid oscillation.',
          fix: 'Weighted the complementary filter heavily toward gyro integration on short windows while letting the accelerometer slowly remove drift.',
        },
        {
          issue: 'Small motor deadzone around low PWM values left the chassis leaning lazily before correcting sharply.',
          fix: 'Added a minimum deadzone offset inside the motor output map so tiny errors immediately overcame static friction.',
        },
      ],
      learned:
        'Nothing teaches you derivative kick, battery sag, and sensor noise faster than watching your robot slam into the workbench every time Kp goes up by 2.',
      nextSteps: [
        'Add wheel encoders for outer-loop position hold so the robot stays parked on one spot.',
        'Swap serial tuning for wireless telemetry on an ESP32 to log step responses live.',
      ],
    },
  },
  {
    slug: 'trackself',
    title: 'TrackSelf — Student Performance Tracking System',
    shortTitle: 'TrackSelf',
    summary: 'Database-backed academic tracking platform with role-based auth and dedicated student, teacher, and admin dashboards.',
    role: 'Full-Stack Developer',
    timeframe: '2024 – 2025',
    year: '2025',
    status: 'Completed',
    featured: false,
    order: 7,
    categories: ['Web'],
    tags: ['PHP', 'MySQL', 'RBAC'],
    links: {},
    diagram: 'trackself',
    starPos: { x: 35, y: 80 },
    caseStudy: {
      problem: [
        'Tracking attendance, test marks, and academic progression across student cohorts often devolves into mismatched spreadsheets shared over messaging apps with zero role boundaries.',
        'I built TrackSelf to unify student self-monitoring, teacher grading inputs, and admin cohort management inside one structured relational web application.',
      ],
      approach: [
        'Designed a normalized MySQL schema linking cohorts, courses, assessments, and user roles, then built a server-rendered PHP backend enforcing role-based access control on every route.',
        'Separated dashboards cleanly for Students (read-only progress & breakdown), Teachers (batch entry & cohort trends), and Administrators (account lifecycle & structural records).',
      ],
      approachCaption: 'Three-role RBAC dashboard architecture backed by normalized PHP + MySQL cohort tables.',
      buildDetails: [
        { label: 'Backend', value: 'PHP with session-based role-based access control (RBAC)' },
        { label: 'Database', value: 'MySQL relational schema across cohorts, subjects, and assessments' },
        { label: 'Dashboards', value: 'Dedicated views for Students, Teachers, and Administrators' },
        { label: 'Focus Areas', value: 'CRUD integrity, access scoping, and straightforward reporting' },
      ],
      results: [
        'Completed end-to-end database-backed web application with working authentication and three isolated role portals.',
        'Strengthened practical SQL modeling, foreign-key integrity, and server-side access-control fundamentals.',
      ],
      metrics: [
        { label: 'User Roles', value: '3 (Student/Staff/Admin)' },
        { label: 'Data Store', value: 'MySQL Relational' },
        { label: 'Status', value: 'Completed' },
      ],
      challenges: [
        {
          issue: 'Preventing horizontal access bugs where one student URL parameter could query another student’s cohort data.',
          fix: 'Enforced session-derived ownership and role checks server-side on every query rather than trusting route parameters.',
        },
        {
          issue: 'Schema drift when supporting multiple assessment types within the same semester.',
          fix: 'Normalized evaluations into typed entries linked by foreign keys instead of adding fixed columns per exam.',
        },
      ],
      learned:
        'Building RBAC and relational schemas without a heavy ORM forced me to actually understand joins, session lifecycle, and server-side authorization boundaries.',
      nextSteps: [
        'Containerize a clean demo seed database or port the API layer to FastAPI/PostgreSQL for modern deployment.',
        'Add CSV import validation for teachers uploading batch grades.',
      ],
    },
  },
];

export const PROJECT_CATEGORIES: ('All' | ProjectCategory)[] = [
  'All',
  'AI/ML',
  'Hardware',
  'Web',
];
