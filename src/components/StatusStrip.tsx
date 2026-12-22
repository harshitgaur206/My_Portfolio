import { useEffect, useState } from 'react';
import { NOW_DATA } from '../content/now';

function formatISTTime(): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '--:--';
  }
}

export function StatusStrip() {
  const [istTime, setIstTime] = useState<string>(() => formatISTTime());

  useEffect(() => {
    const id = window.setInterval(() => setIstTime(formatISTTime()), 15_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div style={{ backgroundColor: 'var(--surface-header)' }} className="border-t border-line backdrop-blur-sm">
      <div className="container-star flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3 font-mono text-[11px] uppercase tracking-[0.08em] text-muted sm:text-xs">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-2 text-ink">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full rounded-full bg-star opacity-60 motion-safe:animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-star" />
            </span>
            <span>
              <span className="text-muted">Status:</span> {NOW_DATA.status}
            </span>
          </span>

          <span className="hidden opacity-40 sm:inline" aria-hidden="true">
            ·
          </span>

          <span className="truncate">
            <span>Now:</span>{' '}
            <span className="text-ink">{NOW_DATA.nowShort}</span>
          </span>
        </div>

        <span className="shrink-0 tabular-nums text-ink">
          <span className="text-muted">IST</span> {istTime}
        </span>
      </div>
    </div>
  );
}
