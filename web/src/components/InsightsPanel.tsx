import { HelpCircle, Loader2, MessageSquareText, Sparkles } from 'lucide-react';
import { MarkdownContent } from './MarkdownContent';

type InsightTab = 'summary' | 'faq';

interface InsightsPanelProps {
  activeTab: InsightTab;
  onTabChange: (tab: InsightTab) => void;
  content: string | null;
  isLoading: boolean;
  loadingType: InsightTab | 'document' | null;
  onGenerateDocumentSummary: () => void;
  onGenerateChatSummary: () => void;
  onGenerateFaq: () => void;
  disabled?: boolean;
  hasMessages: boolean;
}

export function InsightsPanel({
  activeTab,
  onTabChange,
  content,
  isLoading,
  loadingType,
  onGenerateDocumentSummary,
  onGenerateChatSummary,
  onGenerateFaq,
  disabled,
  hasMessages,
}: InsightsPanelProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="mb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[var(--color-accent-emerald)]" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
            AI Insights
          </h2>
        </div>
        <p className="mt-1 text-xs text-[var(--color-text-muted)]">
          Summaries and FAQs powered by your source
        </p>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <button
          onClick={onGenerateDocumentSummary}
          disabled={disabled || isLoading}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-accent-emerald)]/10 px-3 py-2 text-xs font-medium text-[var(--color-accent-emerald)] ring-1 ring-[var(--color-accent-emerald)]/20 transition-all hover:bg-[var(--color-accent-emerald)]/20 disabled:opacity-40"
        >
          {loadingType === 'document' ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
          Doc Summary
        </button>
        <button
          onClick={() => { onTabChange('summary'); onGenerateChatSummary(); }}
          disabled={disabled || isLoading || !hasMessages}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-surface-800)] px-3 py-2 text-xs font-medium text-[var(--color-text-secondary)] ring-1 ring-[var(--color-border-subtle)] transition-all hover:text-[var(--color-text-primary)] disabled:opacity-40"
        >
          {loadingType === 'summary' ? <Loader2 className="h-3 w-3 animate-spin" /> : <MessageSquareText className="h-3 w-3" />}
          Chat Summary
        </button>
        <button
          onClick={() => { onTabChange('faq'); onGenerateFaq(); }}
          disabled={disabled || isLoading}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-surface-800)] px-3 py-2 text-xs font-medium text-[var(--color-text-secondary)] ring-1 ring-[var(--color-border-subtle)] transition-all hover:text-[var(--color-text-primary)] disabled:opacity-40"
        >
          {loadingType === 'faq' ? <Loader2 className="h-3 w-3 animate-spin" /> : <HelpCircle className="h-3 w-3" />}
          Generate FAQ
        </button>
      </div>

      <div className="mb-3 flex rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface-950)] p-1">
        {(['summary', 'faq'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => onTabChange(tab)}
            className={`flex-1 rounded-md py-1.5 text-xs font-medium capitalize transition-all ${
              activeTab === tab
                ? 'bg-[var(--color-surface-800)] text-[var(--color-text-primary)] shadow-sm'
                : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]'
            }`}
          >
            {tab === 'summary' ? 'Summary' : 'FAQ'}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-950)]/50 p-5">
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
            <p className="text-sm text-[var(--color-text-secondary)]">
              Generate a summary or FAQ
            </p>
            <p className="mt-1 max-w-xs text-xs text-[var(--color-text-muted)]">
              Use the buttons above to analyze your document or chat conversation.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
