import { FileText, Globe, Hash, Layers, Trash2 } from 'lucide-react';
import type { DocumentSession } from '../types';

interface SourcePanelProps {
  session: DocumentSession | null;
  onDelete?: () => void;
}

function formatCount(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return n.toString();
}

function sourceIcon(type: string) {
  if (type === 'url') return Globe;
  return FileText;
}

export function SourcePanel({ session, onDelete }: SourcePanelProps) {
  if (!session) {
    return (
      <div className="flex h-full flex-col items-center justify-center text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-surface-800)]">
          <Layers className="h-6 w-6 text-[var(--color-text-muted)]" />
        </div>
        <p className="text-sm font-medium text-[var(--color-text-secondary)]">No source loaded</p>
        <p className="mt-1 text-xs text-[var(--color-text-muted)]">
          Upload a file or fetch a URL to begin
        </p>
      </div>
    );
  }

  const Icon = sourceIcon(session.sourceType);

  return (
    <div className="flex h-full flex-col">
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
            Active Source
          </h2>
        </div>
        {onDelete && (
          <button
            onClick={onDelete}
            className="rounded-lg p-1.5 text-[var(--color-text-muted)] transition-colors hover:bg-red-500/10 hover:text-red-400"
            title="Remove source"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-950)]/50 p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-accent-cyan)]/10">
            <Icon className="h-5 w-5 text-[var(--color-accent-cyan)]" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-semibold text-[var(--color-text-primary)]">
              {session.title}
            </h3>
            <p className="mt-0.5 text-xs uppercase tracking-wide text-[var(--color-text-muted)]">
              {session.sourceType}
            </p>
          </div>
        </div>

        {session.sourceUrl && (
          <a
            href={session.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 block truncate text-xs text-[var(--color-accent-cyan)] hover:underline"
          >
            {session.sourceUrl}
          </a>
        )}

        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-lg bg-[var(--color-surface-800)] px-3 py-2">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wide text-[var(--color-text-muted)]">
              <Hash className="h-3 w-3" />
              Characters
            </div>
            <p className="mt-0.5 font-mono text-sm font-medium text-[var(--color-text-primary)]">
              {formatCount(session.characterCount)}
            </p>
          </div>
          <div className="rounded-lg bg-[var(--color-surface-800)] px-3 py-2">
            <div className="text-[10px] uppercase tracking-wide text-[var(--color-text-muted)]">
              Messages
            </div>
            <p className="mt-0.5 font-mono text-sm font-medium text-[var(--color-text-primary)]">
              {session.messages.length}
            </p>
          </div>
        </div>

        {session.isTruncated && (
          <p className="mt-3 rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-400 ring-1 ring-amber-500/20">
            Large document — stored content was truncated for performance.
          </p>
        )}
      </div>

      {session.summary && (
        <div className="mt-4 flex-1 overflow-y-auto rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-950)]/50 p-4">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-accent-emerald)]">
            Document Summary
          </p>
          <p className="text-xs leading-relaxed text-[var(--color-text-secondary)] line-clamp-[20]">
            {session.summary.replace(/[#*`]/g, '').slice(0, 500)}
            {session.summary.length > 500 ? '...' : ''}
          </p>
        </div>
      )}
    </div>
  );
}
