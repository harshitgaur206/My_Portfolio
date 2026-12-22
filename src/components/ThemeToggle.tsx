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
      className={`inline-flex items-center justify-center rounded-full border border-line bg-surface text-ink transition-all duration-200 hover:border-accent-border hover:text-accent ${
        compact ? 'h-9 w-9' : 'gap-1.5 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.07em]'
      }`}
    >
      {isLight ? (
        <Moon className="h-3.5 w-3.5 shrink-0" />
      ) : (
        <Sun className="h-3.5 w-3.5 shrink-0 text-star" />
      )}
      {!compact && <span>{isLight ? 'Dark' : 'Bright'}</span>}
    </button>
  );
}
