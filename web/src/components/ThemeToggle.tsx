import { Monitor, Moon, Sun } from 'lucide-react';
import type { ThemePreference } from '../hooks/useTheme';

const OPTIONS: { value: ThemePreference; label: string; icon: typeof Moon }[] = [
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'system', label: 'System', icon: Monitor },
];

interface ThemeToggleProps {
  preference: ThemePreference;
  onChange: (theme: ThemePreference) => void;
}

export function ThemeToggle({ preference, onChange }: ThemeToggleProps) {
  return (
    <div
      className="flex items-center rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface-850)] p-0.5"
      role="group"
      aria-label="Theme"
    >
      {OPTIONS.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          onClick={() => onChange(value)}
          title={`${label} mode`}
          aria-pressed={preference === value}
          className={`flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium transition-all ${
            preference === value
              ? 'bg-[var(--color-surface-700)] text-[var(--color-text-primary)] shadow-sm'
              : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]'
          }`}
        >
          <Icon className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{label}</span>
        </button>
      ))}
    </div>
  );
}
