import { ChevronDown, ExternalLink } from 'lucide-react';
import type { ModelInfo } from '../types';

interface ModelSelectorBarProps {
  models: ModelInfo[];
  value: string;
  onChange: (modelId: string) => void;
  disabled?: boolean;
  compact?: boolean;
  onOpenComparison?: () => void;
}

export function ModelSelectorBar({
  models,
  value,
  onChange,
  disabled,
  compact,
  onOpenComparison,
}: ModelSelectorBarProps) {
  const current = models.find((m) => m.id === value);

  return (
    <div className={compact ? 'min-w-[180px]' : 'w-full max-w-sm'}>
      {!compact && (
        <label className="mb-1.5 block font-mono text-[9px] uppercase tracking-widest text-[var(--color-text-muted)]">
          Active AI model
        </label>
      )}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled || models.length === 0}
            className="w-full appearance-none rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface-850)] py-2 pl-3 pr-8 text-xs font-medium text-[var(--color-text-primary)] transition-colors focus:border-[var(--color-accent-cyan)]/40 focus:outline-none disabled:opacity-50"
            title={current?.label ?? 'Select model'}
          >
            {models.map((model) => (
              <option key={model.id} value={model.id}>
                {model.label}
              </option>
            ))}
          </select>
          <ChevronDown
            size={14}
            className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
          />
        </div>
        {onOpenComparison && (
          <button
            type="button"
            onClick={onOpenComparison}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface-850)] px-2.5 py-2 text-[10px] font-medium uppercase tracking-wide text-[var(--color-accent-violet)] transition-colors hover:border-[var(--color-accent-violet)]/30"
            title="Open model comparison in new tab"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            {!compact && <span className="hidden sm:inline">Compare</span>}
          </button>
        )}
      </div>
    </div>
  );
}
