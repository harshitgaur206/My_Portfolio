import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface ThemeToggleProps {
  compact?: boolean;
}

export function ThemeToggle({ compact = false }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === 'light';
  const nextLabel = isLight ? 'Switch to dark mode' : 'Switch to light mode';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={nextLabel}
      aria-pressed={!isLight}
      title={nextLabel}
      className={`relative inline-flex items-center justify-center rounded-full border border-accent-border bg-accent-soft text-accent transition-all duration-200 hover:scale-105 hover:bg-accent hover:text-accent-ink ${
        compact ? 'h-9 w-9 sm:h-10 sm:w-10' : 'min-h-[40px] gap-1.5 px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.07em]'
      }`}
    >
      {isLight ? (
        <Moon className="h-4 w-4 shrink-0" />
      ) : (
        <Sun className="h-4 w-4 shrink-0" />
      )}
      {!compact && <span>{isLight ? 'Dark' : 'Light'}</span>}
    </button>
  );
}
