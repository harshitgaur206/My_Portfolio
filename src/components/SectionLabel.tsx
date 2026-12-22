interface SectionLabelProps {
  index: string;
  label: string;
  className?: string;
}

export function SectionLabel({ index, label, className = '' }: SectionLabelProps) {
  return (
    <p className={`font-mono-label mb-4 inline-flex items-center gap-2.5 text-muted ${className}`}>
      <span className="text-star">{index}</span>
      <span aria-hidden="true" className="opacity-40">
        /
      </span>
      <span>{label}</span>
    </p>
  );
}
