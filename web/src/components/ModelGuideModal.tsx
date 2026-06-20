import { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Star,
  ThumbsDown,
  ThumbsUp,
  X,
  Zap,
} from 'lucide-react';
import {
  MODEL_GUIDE,
  MODEL_GUIDE_INTRO,
  RECOMMENDED_MODEL,
  scoreColor,
  type ModelGuideEntry,
} from '../data/modelGuide';

interface ModelGuideModalProps {
  onClose: () => void;
  onSelectModel?: (modelId: string) => void;
  currentModel?: string;
}

function ScoreBar({ score }: { score: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--color-surface-800)]">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${score}%`, backgroundColor: scoreColor(score) }}
        />
      </div>
      <span className="text-xs font-mono font-medium" style={{ color: scoreColor(score) }}>
        {score}/100
      </span>
    </div>
  );
}

function ModelCard({
  model,
  expanded,
  onToggle,
  onSelect,
  isCurrent,
}: {
  model: ModelGuideEntry;
  expanded: boolean;
  onToggle: () => void;
  onSelect?: () => void;
  isCurrent: boolean;
}) {
  return (
    <div
      className={`rounded-xl border transition-all ${
        model.recommended
          ? 'border-[var(--color-accent-emerald)]/40 bg-[var(--color-accent-emerald)]/5'
          : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-950)]/50'
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-start gap-3 p-4 text-left"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold text-[var(--color-text-primary)]">{model.label}</h3>
            {model.recommended && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-accent-emerald)]/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--color-accent-emerald)]">
                <Star className="h-3 w-3 fill-current" />
                Best for DocuBuddy
              </span>
            )}
            {isCurrent && (
              <span className="rounded-full bg-[var(--color-accent-cyan)]/15 px-2 py-0.5 text-[10px] font-medium text-[var(--color-accent-cyan)]">
                Current
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{model.simpleDescription}</p>
          <div className="mt-3 grid grid-cols-3 gap-2 text-[10px] uppercase tracking-wide text-[var(--color-text-muted)]">
            <span>Speed: <strong className="text-[var(--color-text-secondary)]">{model.speed}</strong></span>
            <span>Quality: <strong className="text-[var(--color-text-secondary)]">{model.quality}</strong></span>
            <span>Context: <strong className="text-[var(--color-text-secondary)]">{model.contextSize}</strong></span>
          </div>
          <div className="mt-2">
            <p className="mb-1 text-[10px] uppercase tracking-wide text-[var(--color-text-muted)]">
              DocuBuddy fit
            </p>
            <ScoreBar score={model.docuBuddyScore} />
          </div>
        </div>
        {expanded ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-[var(--color-text-muted)]" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-[var(--color-text-muted)]" />
        )}
      </button>

      {expanded && (
        <div className="border-t border-[var(--color-border-subtle)] px-4 pb-4 pt-3 animate-fade-in">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--color-accent-emerald)]">
                <ThumbsUp className="h-3.5 w-3.5" /> Strengths
              </p>
              <ul className="space-y-1.5">
                {model.strengths.map((s) => (
                  <li key={s} className="flex gap-2 text-sm text-[var(--color-text-secondary)]">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-accent-emerald)]" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-amber-500">
                <ThumbsDown className="h-3.5 w-3.5" /> Weaknesses
              </p>
              <ul className="space-y-1.5">
                {model.weaknesses.map((w) => (
                  <li key={w} className="text-sm text-[var(--color-text-secondary)]">• {w}</li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mt-4">
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
              Best used for
            </p>
            <div className="flex flex-wrap gap-1.5">
              {model.bestFor.map((b) => (
                <span
                  key={b}
                  className="rounded-md bg-[var(--color-surface-800)] px-2 py-1 text-xs text-[var(--color-text-secondary)]"
                >
                  {b}
                </span>
              ))}
            </div>
          </div>
          {onSelect && (
            <button
              type="button"
              onClick={onSelect}
              className="mt-4 w-full rounded-lg bg-[var(--color-surface-800)] py-2 text-sm font-medium text-[var(--color-text-primary)] ring-1 ring-[var(--color-border-subtle)] transition-all hover:ring-[var(--color-accent-cyan)]/40"
            >
              Use this model
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function ModelGuideModal({ onClose, onSelectModel, currentModel }: ModelGuideModalProps) {
  const [expandedId, setExpandedId] = useState<string | null>(RECOMMENDED_MODEL);
  const [sortBy, setSortBy] = useState<'score' | 'category'>('score');

  const sorted = useMemo(() => {
    const list = [...MODEL_GUIDE];
    if (sortBy === 'score') return list.sort((a, b) => b.docuBuddyScore - a.docuBuddyScore);
    return list.sort((a, b) => a.category.localeCompare(b.category) || b.docuBuddyScore - a.docuBuddyScore);
  }, [sortBy]);

  const recommended = MODEL_GUIDE.find((m) => m.id === RECOMMENDED_MODEL)!;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 backdrop-blur-sm" style={{ background: 'var(--color-overlay)' }} onClick={onClose} />

      <div className="glass-panel gradient-border relative flex max-h-[92vh] w-full max-w-3xl flex-col animate-fade-in rounded-2xl shadow-2xl">
        <div className="shrink-0 border-b border-[var(--color-border-subtle)] p-6 pb-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-accent-violet)]/15">
                <BookOpen className="h-5 w-5 text-[var(--color-accent-violet)]" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">
                  Free AI Model Guide
                </h2>
                <p className="mt-0.5 text-sm text-[var(--color-text-muted)]">
                  Plain-language comparison for new users
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-800)] hover:text-[var(--color-text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 space-y-3 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-950)]/60 p-4">
            <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
              {MODEL_GUIDE_INTRO.summary}
            </p>
            <div className="rounded-lg border border-[var(--color-accent-emerald)]/30 bg-[var(--color-accent-emerald)]/8 p-3">
              <p className="flex items-center gap-2 text-sm font-medium text-[var(--color-accent-emerald)]">
                <Zap className="h-4 w-4" />
                Our recommendation
              </p>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                {MODEL_GUIDE_INTRO.recommendation}
              </p>
              {onSelectModel && (
                <button
                  type="button"
                  onClick={() => { onSelectModel(RECOMMENDED_MODEL); onClose(); }}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-accent-emerald)]/20 px-3 py-1.5 text-xs font-semibold text-[var(--color-accent-emerald)] transition-all hover:bg-[var(--color-accent-emerald)]/30"
                >
                  <Star className="h-3 w-3 fill-current" />
                  Use {recommended.label}
                </button>
              )}
            </div>
            <p className="text-xs text-[var(--color-text-muted)]">{MODEL_GUIDE_INTRO.tip}</p>
          </div>

          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => setSortBy('score')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                sortBy === 'score'
                  ? 'bg-[var(--color-surface-800)] text-[var(--color-text-primary)]'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]'
              }`}
            >
              Sort by DocuBuddy fit
            </button>
            <button
              type="button"
              onClick={() => setSortBy('category')}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                sortBy === 'category'
                  ? 'bg-[var(--color-surface-800)] text-[var(--color-text-primary)]'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]'
              }`}
            >
              Sort by category
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-6 pt-4">
          {sorted.map((model) => (
            <ModelCard
              key={model.id}
              model={model}
              expanded={expandedId === model.id}
              onToggle={() => setExpandedId(expandedId === model.id ? null : model.id)}
              onSelect={onSelectModel ? () => { onSelectModel(model.id); onClose(); } : undefined}
              isCurrent={currentModel === model.id}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export { RECOMMENDED_MODEL };
