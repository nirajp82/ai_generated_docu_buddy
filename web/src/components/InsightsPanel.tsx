import {
  FileText,
  HelpCircle,
  Loader2,
  MessageSquareText,
  Sparkles,
} from 'lucide-react';
import { MarkdownContent } from './MarkdownContent';

export type InsightMode = 'document-summary' | 'chat-summary' | 'faq' | null;

interface InsightsPanelProps {
  mode: InsightMode;
  content: string | null;
  isLoading: boolean;
  loadingMode: InsightMode;
  onGenerateDocumentSummary: () => void;
  onGenerateChatSummary: () => void;
  onGenerateFaq: () => void;
  disabled?: boolean;
  hasMessages: boolean;
}

const ACTIONS = [
  {
    id: 'document-summary' as const,
    title: 'Document Summary',
    description: 'Executive overview, key points, and takeaways from your uploaded source.',
    icon: FileText,
    accent: 'emerald',
    runKey: 'onGenerateDocumentSummary' as const,
  },
  {
    id: 'chat-summary' as const,
    title: 'Conversation Brief',
    description: 'Summarize your ChatBuddy thread into a professional briefing.',
    icon: MessageSquareText,
    accent: 'cyan',
    runKey: 'onGenerateChatSummary' as const,
    needsMessages: true,
  },
  {
    id: 'faq' as const,
    title: 'FAQ Generator',
    description: 'Create 5–10 Q&A pairs from the document and chat context.',
    icon: HelpCircle,
    accent: 'violet',
    runKey: 'onGenerateFaq' as const,
  },
];

export function InsightsPanel({
  mode,
  content,
  isLoading,
  loadingMode,
  onGenerateDocumentSummary,
  onGenerateChatSummary,
  onGenerateFaq,
  disabled,
  hasMessages,
}: InsightsPanelProps) {
  const handlers = {
    onGenerateDocumentSummary,
    onGenerateChatSummary,
    onGenerateFaq,
  };

  const modeLabel =
    mode === 'document-summary'
      ? 'Document Summary'
      : mode === 'chat-summary'
        ? 'Conversation Brief'
        : mode === 'faq'
          ? 'FAQ'
          : null;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <p className="mb-4 shrink-0 text-xs text-[var(--color-text-secondary)]">
        Choose one action below — results appear in the panel underneath.
      </p>

      <div className="mb-4 shrink-0 space-y-3">
        {ACTIONS.map((action) => {
          const Icon = action.icon;
          const isRunning = loadingMode === action.id;
          const isActive = mode === action.id;
          const blocked = action.needsMessages && !hasMessages;
          const handler = handlers[action.runKey];

          return (
            <button
              key={action.id}
              type="button"
              onClick={handler}
              disabled={disabled || isLoading || blocked}
              className={`group w-full rounded-xl border p-4 text-left transition-all disabled:cursor-not-allowed disabled:opacity-40 ${
                isActive
                  ? 'border-[var(--color-accent-cyan)]/30 bg-[var(--color-accent-cyan)]/5'
                  : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-950)]/50 hover:border-[var(--color-border-accent)] hover:bg-[var(--color-surface-900)]'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-surface-850)] ring-1 ring-[var(--color-border-subtle)]">
                  {isRunning ? (
                    <Loader2 className="h-4 w-4 animate-spin text-[var(--color-accent-cyan)]" />
                  ) : (
                    <Icon className="h-4 w-4 text-[var(--color-accent-cyan)]" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-[var(--color-text-primary)]">{action.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-muted)]">
                    {action.description}
                  </p>
                  {blocked && (
                    <p className="mt-2 text-[10px] uppercase tracking-wide text-amber-400/80">
                      Start a ChatBuddy conversation first
                    </p>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex min-h-0 flex-1 flex-col rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-950)]/50">
        <div className="flex items-center justify-between border-b border-[var(--color-border-subtle)] px-4 py-2.5">
          <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--color-text-muted)]">
            Output
          </span>
          {modeLabel && (
            <span className="rounded-md bg-[var(--color-accent-violet)]/10 px-2 py-0.5 text-[10px] font-medium text-[var(--color-accent-violet)]">
              {modeLabel}
            </span>
          )}
        </div>

        <div className="panel-scroll min-h-0 flex-1 overflow-x-hidden p-5">
          {isLoading && !content ? (
            <div className="flex h-full min-h-[180px] flex-col items-center justify-center">
              <Loader2 className="mb-3 h-8 w-8 animate-spin text-[var(--color-accent-emerald)]" />
              <p className="text-sm text-[var(--color-text-muted)]">Generating insights...</p>
            </div>
          ) : content ? (
            <MarkdownContent content={content} />
          ) : (
            <div className="flex h-full min-h-[180px] flex-col items-center justify-center text-center">
              <Sparkles className="mb-3 h-8 w-8 text-[var(--color-text-muted)] opacity-50" />
              <p className="text-sm text-[var(--color-text-secondary)]">No insight generated yet</p>
              <p className="mt-1 max-w-xs text-xs text-[var(--color-text-muted)]">
                Select Document Summary, Conversation Brief, or FAQ Generator above.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
