import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface ThemeToggleProps {
  compact?: boolean;
}

export function ThemeToggle({ compact = false }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === 'light';
  const nextLabel = isLight ? 'Switch to dark mode' : 'Switch to bright mode';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={nextLabel}
      title={nextLabel}
      style={{ boxShadow: '0 0 0 2px var(--accent-soft), 0 6px 16px -8px var(--accent-border)' }}
      className={`relative inline-flex items-center justify-center rounded-full border border-accent-border bg-accent-soft text-accent transition-all duration-200 hover:scale-105 hover:bg-accent hover:text-accent-ink ${
        compact ? 'h-9 w-9' : 'gap-1.5 px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.07em]'
      }`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-[2px] rounded-full border border-accent/45 motion-safe:animate-ping"
        style={{ animationDuration: '2.8s' }}
      />
      {isLight ? (
        <Moon className="relative z-10 h-4 w-4 shrink-0" />
      ) : (
        <Sun className="relative z-10 h-4 w-4 shrink-0" />
      )}
      {!compact && <span className="relative z-10">{isLight ? 'Dark' : 'Light'}</span>}
    </button>
  );
}
