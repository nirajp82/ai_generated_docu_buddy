import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  Copy,
  ExternalLink,
  FileJson,
  Key,
  ShieldAlert,
} from 'lucide-react';
import { api } from '../api/client';

interface ConfigTemplate {
  fileName: string;
  relativePath: string;
  absolutePath: string;
  template: string;
  exampleFile: string;
  getKeyUrl: string;
  instructions: string[];
}

interface SetupGuidePanelProps {
  onOpenSettings: () => void;
}

export function SetupGuidePanel({ onOpenSettings }: SetupGuidePanelProps) {
  const [config, setConfig] = useState<ConfigTemplate | null>(null);
  const [copied, setCopied] = useState<'path' | 'template' | null>(null);

  useEffect(() => {
    api.getConfigTemplate().then(setConfig).catch(() => {});
  }, []);

  const copy = async (text: string, type: 'path' | 'template') => {
    await navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(null), 2000);
  };

  if (!config) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-2xl rounded-2xl border border-[var(--color-accent-cyan)]/25 bg-gradient-to-br from-[var(--color-accent-cyan)]/5 to-[var(--color-accent-violet)]/5 p-6 shadow-xl"
    >
      <div className="mb-4 flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-accent-cyan)]/15">
          <Key className="h-5 w-5 text-[var(--color-accent-cyan)]" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-[var(--color-text-primary)]">
            First-time setup: OpenRouter API key
          </h3>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            DocuBuddy needs a free API key to power summaries and ChatBuddy. Your key stays on your machine — never in GitHub.
          </p>
        </div>
      </div>

      <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/8 px-3 py-2.5 text-xs text-amber-600 dark:text-amber-300">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          <strong>{config.fileName}</strong> is in <code className="rounded bg-black/10 px-1">.gitignore</code>.
          Do not remove it from .gitignore or commit your real key.
        </span>
      </div>

      <ol className="mb-4 space-y-2 text-sm text-[var(--color-text-secondary)]">
        {config.instructions.map((step, i) => (
          <li key={step} className="flex gap-2">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--color-surface-800)] text-xs font-semibold text-[var(--color-accent-cyan)]">
              {i + 1}
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>

      <div className="mb-3">
        <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-[var(--color-text-muted)]">
          Create this file
        </p>
        <div className="flex items-center gap-2 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-950)] px-3 py-2.5">
          <FileJson className="h-4 w-4 shrink-0 text-[var(--color-accent-violet)]" />
          <code className="flex-1 truncate text-xs text-[var(--color-text-primary)]">{config.relativePath}</code>
          <button
            type="button"
            onClick={() => copy(config.relativePath, 'path')}
            className="shrink-0 rounded-lg p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-800)] hover:text-[var(--color-text-primary)]"
            title="Copy path"
          >
            {copied === 'path' ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      <div className="mb-4">
        <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-[var(--color-text-muted)]">
          File contents (template)
        </p>
        <pre className="relative overflow-x-auto rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-950)] p-4 text-xs leading-relaxed text-[var(--color-text-secondary)]">
          {config.template}
          <button
            type="button"
            onClick={() => copy(config.template, 'template')}
            className="absolute right-2 top-2 rounded-lg bg-[var(--color-surface-800)] p-1.5 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
          >
            {copied === 'template' ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
        </pre>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onOpenSettings}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[var(--color-accent-cyan)] to-[var(--color-accent-violet)] px-4 py-2.5 text-sm font-semibold text-white shadow-lg transition-opacity hover:opacity-90"
        >
          <Key className="h-4 w-4" />
          Configure in Settings
        </button>
        <a
          href={config.getKeyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-900)] px-4 py-2.5 text-sm font-medium text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-accent-cyan)]"
        >
          Get free API key
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </motion.div>
  );
}
