interface StatusBadgeProps {
  label: string;
}

export function StatusBadge({ label }: StatusBadgeProps) {
  const normalized = label.toLowerCase();
  const isDone =
    normalized === 'completed' ||
    normalized === 'presented' ||
    normalized === 'published' ||
    normalized === 'comfortable' ||
    normalized === 'finalist' ||
    normalized === 'shortlisted';

  const tone = isDone
    ? 'border-accent-border bg-accent-soft text-accent'
    : 'border-star-border bg-star-soft text-star';

  const dot = isDone ? 'bg-accent' : 'bg-star';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-[0.07em] ${tone}`}
    >
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
}
