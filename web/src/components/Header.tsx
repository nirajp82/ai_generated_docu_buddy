import { FileText, HelpCircle, Plus, Settings, Sparkles, Zap } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import type { ThemePreference } from '../hooks/useTheme';

interface HeaderProps {
  hasApiKey: boolean;
  onOpenSettings: () => void;
  onOpenModelGuide: () => void;
  onNewDocument?: () => void;
  hasSession?: boolean;
  theme: ThemePreference;
  onThemeChange: (theme: ThemePreference) => void;
}

export function Header({
  hasApiKey,
  onOpenSettings,
  onOpenModelGuide,
  onNewDocument,
  hasSession,
  theme,
  onThemeChange,
}: HeaderProps) {
  return (
    <header className="relative z-20 border-b border-[var(--color-border-subtle)] bg-[var(--color-surface-900)]/80 backdrop-blur-xl">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--color-accent-cyan)] to-transparent opacity-60" />

      <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-6">
        <div className="flex items-center gap-4">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--color-accent-cyan)]/20 to-[var(--color-accent-violet)]/20 ring-1 ring-[var(--color-border-accent)]">
            <FileText className="h-5 w-5 text-[var(--color-accent-cyan)]" strokeWidth={1.75} />
            <div className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[var(--color-accent-emerald)] ring-2 ring-[var(--color-surface-900)]" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-semibold tracking-tight text-[var(--color-text-primary)]">
                DocuBuddy
              </h1>
              <span className="rounded-md bg-[var(--color-accent-violet)]/15 px-2 py-0.5 text-[10px] font-medium uppercase tracking-widest text-[var(--color-accent-violet)] ring-1 ring-[var(--color-accent-violet)]/25">
                Enterprise
              </span>
            </div>
            <p className="text-xs text-[var(--color-text-muted)]">
              Document intelligence · ChatBuddy · Insights
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {hasSession && onNewDocument && (
            <button
              onClick={onNewDocument}
              className="hidden items-center gap-1.5 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface-850)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] transition-all hover:border-[var(--color-accent-cyan)]/30 hover:text-[var(--color-accent-cyan)] sm:inline-flex"
            >
              <Plus className="h-3.5 w-3.5" />
              New Document
            </button>
          )}

          <button
            onClick={onOpenModelGuide}
            className="hidden items-center gap-1.5 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface-850)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] transition-all hover:border-[var(--color-accent-violet)]/30 hover:text-[var(--color-accent-violet)] sm:inline-flex"
            title="Compare free AI models"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            Model Guide
          </button>

          <ThemeToggle preference={theme} onChange={onThemeChange} />

          <div className="hidden items-center gap-2 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface-850)]/60 px-3 py-1.5 lg:flex">
            <Zap className="h-3.5 w-3.5 text-[var(--color-accent-cyan)]" />
            <span className="text-xs text-[var(--color-text-secondary)]">
              Powered by <span className="font-medium text-[var(--color-text-primary)]">OpenRouter</span>
            </span>
          </div>

          <div className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
            hasApiKey
              ? 'status-ready bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20'
              : 'status-warn bg-amber-500/10 text-amber-400 ring-1 ring-amber-500/20'
          }`}>
            <Sparkles className="h-3 w-3" />
            <span className="hidden sm:inline">{hasApiKey ? 'AI Ready' : 'Configure API Key'}</span>
          </div>

          <button
            onClick={onOpenSettings}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface-850)] text-[var(--color-text-secondary)] transition-all hover:border-[var(--color-border-accent)] hover:text-[var(--color-accent-cyan)]"
            aria-label="Settings"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
