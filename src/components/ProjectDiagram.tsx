import { DiagramKind } from '../content/projects';
import { ProjectCover } from './ProjectCover';

interface ProjectDiagramProps {
  kind: DiagramKind;
  mode?: 'cover' | 'flow';
  className?: string;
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
    return <ProjectCover kind={kind} className={className} />;
  }

  const steps = FLOW_STEPS[kind];
  return (
    <div className={`blueprint-grid rounded-2xl border border-line bg-surface p-3.5 sm:p-5 md:p-7 ${className}`}>
      <div className="flex flex-col gap-2 sm:grid sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        {steps.map((step, idx) => (
          <div key={step.label} className="relative flex flex-col">
            <div
              className={`relative flex flex-1 flex-col justify-between rounded-xl border bg-bg/95 p-3.5 sm:p-4 ${
                step.highlight ? 'border-star-border' : 'border-accent-border'
              }`}
            >
              <span className={`font-mono text-[10px] uppercase tracking-[0.08em] ${step.highlight ? 'text-star' : 'text-accent'}`}>
                0{idx + 1} / Step
              </span>
              <p className="mt-1.5 font-display text-[15px] font-semibold text-ink sm:mt-2 sm:text-base">{step.label}</p>
              <p className="mt-0.5 font-mono text-[10.5px] text-muted sm:mt-1 sm:text-[11px]">{step.sub}</p>
              {idx < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 -right-3 hidden -translate-y-1/2 font-mono text-xs text-accent lg:block"
                >
                  →
                </span>
              )}
            </div>
            {idx < steps.length - 1 && (
              <span
                aria-hidden="true"
                className="mx-auto my-0.5 font-mono text-xs leading-none text-accent sm:hidden"
              >
                ↓
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
