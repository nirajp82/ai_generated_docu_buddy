import { useEffect, useState } from 'react';
import { AlertCircle, BookOpen, ExternalLink, Key, Loader2, Star, X } from 'lucide-react';
import { api, ApiError } from '../api/client';
import { RECOMMENDED_MODEL } from '../data/modelGuide';
import {
  CUSTOM_MODEL_VALUE,
  type AppSettings,
  type ModelInfo,
} from '../types';

interface SettingsModalProps {
  settings: AppSettings;
  configFileName: string;
  maskedApiKey?: string;
  hasExistingKey: boolean;
  onSave: (settings: AppSettings) => Promise<void>;
  onClose: () => void;
  onOpenModelGuide?: () => void;
}
export function SettingsModal({
  settings,
  configFileName,
  maskedApiKey,
  hasExistingKey,
  onSave,
  onClose,
  onOpenModelGuide,
}: SettingsModalProps) {  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState(settings.model);
  const [useCustomModel, setUseCustomModel] = useState(settings.useCustomModel);
  const [customModel, setCustomModel] = useState(settings.customModel);
  const [models, setModels] = useState<ModelInfo[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getModels().then(setModels).catch(() => {});
  }, []);

  const selectValue = useCustomModel ? CUSTOM_MODEL_VALUE : model;

  const handleModelChange = (value: string) => {
    if (value === CUSTOM_MODEL_VALUE) {
      setUseCustomModel(true);
    } else {
      setUseCustomModel(false);
      setModel(value);
    }
  };

  const handleSave = async () => {
    setError(null);
    setSaving(true);
    try {
      const next: AppSettings = {
        apiKey: apiKey.trim(),
        model,
        useCustomModel,
        customModel,
      };
      await onSave(next);
      onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const grouped = models.reduce<Record<string, ModelInfo[]>>((acc, m) => {
    (acc[m.category] ??= []).push(m);
    return acc;
  }, {});

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 backdrop-blur-sm" style={{ background: 'var(--color-overlay)' }} onClick={onClose} />

      <div className="glass-panel gradient-border relative max-h-[90vh] w-full max-w-md animate-fade-in overflow-y-auto rounded-2xl p-6 shadow-2xl">
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">Settings</h2>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
              API key is saved to <code className="text-[var(--color-accent-cyan)]">{configFileName}</code> on the server.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-[var(--color-text-muted)] transition-colors hover:bg-white/5 hover:text-[var(--color-text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2.5 text-sm text-red-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-5">
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-[var(--color-text-secondary)]">
              <Key className="h-3.5 w-3.5" />
              OpenRouter API Key
            </label>
            {hasExistingKey && maskedApiKey && (
              <p className="mb-2 rounded-lg bg-emerald-500/10 px-3 py-2 text-xs text-emerald-400 ring-1 ring-emerald-500/20">
                Configured: <span className="font-mono">{maskedApiKey}</span>
              </p>
            )}
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder={hasExistingKey ? 'Leave blank to keep existing key' : 'sk-or-v1-...'}
              className="w-full rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-950)] px-4 py-3 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] outline-none transition-colors focus:border-[var(--color-accent-cyan)]/50 focus:ring-1 focus:ring-[var(--color-accent-cyan)]/25"
            />
            <a
              href="https://openrouter.ai/keys"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-xs text-[var(--color-accent-cyan)] hover:underline"
            >
              Get your free API key
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-sm font-medium text-[var(--color-text-secondary)]">
                AI Model
              </label>
              {onOpenModelGuide && (
                <button
                  type="button"
                  onClick={onOpenModelGuide}
                  className="inline-flex items-center gap-1 text-xs text-[var(--color-accent-violet)] hover:underline"
                >
                  <BookOpen className="h-3 w-3" />
                  Compare models
                </button>
              )}
            </div>
            <select
              value={selectValue}
              onChange={(e) => handleModelChange(e.target.value)}
              className="w-full rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-950)] px-4 py-3 text-sm text-[var(--color-text-primary)] outline-none transition-colors focus:border-[var(--color-accent-cyan)]/50"
            >
              {Object.entries(grouped).map(([category, items]) => (
                <optgroup key={category} label={category}>
                  {items.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}{m.id === RECOMMENDED_MODEL ? ' ★ Recommended' : ''}
                    </option>
                  ))}
                </optgroup>
              ))}
              <option value={CUSTOM_MODEL_VALUE}>Custom model...</option>
            </select>

            {model === RECOMMENDED_MODEL && !useCustomModel && (
              <p className="mt-2 flex items-center gap-1.5 text-xs text-[var(--color-accent-emerald)]">
                <Star className="h-3 w-3 fill-current" />
                Recommended for document summaries and ChatBuddy
              </p>
            )}

            {!useCustomModel && model !== RECOMMENDED_MODEL && (
              <button
                type="button"
                onClick={() => { setUseCustomModel(false); setModel(RECOMMENDED_MODEL); }}
                className="mt-2 text-xs text-[var(--color-accent-cyan)] hover:underline"
              >
                Switch to recommended model (Gemini 2.0 Flash)
              </button>
            )}
            {useCustomModel && (
              <input
                type="text"
                value={customModel}
                onChange={(e) => setCustomModel(e.target.value)}
                placeholder="provider/model-name e.g. openai/gpt-4o"
                className="mt-2 w-full rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-950)] px-4 py-3 text-sm font-mono text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] outline-none transition-colors focus:border-[var(--color-accent-violet)]/50"
              />
            )}

            <p className="mt-2 text-xs text-[var(--color-text-muted)]">
              Pick a free model or enter any OpenRouter model ID manually.
            </p>
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <button
            onClick={onClose}
            disabled={saving}
            className="flex-1 rounded-xl border border-[var(--color-border-subtle)] px-4 py-2.5 text-sm font-medium text-[var(--color-text-secondary)] transition-colors hover:bg-white/5 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving || (useCustomModel && !customModel.trim()) || (!hasExistingKey && !apiKey.trim())}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[var(--color-accent-cyan)] to-[var(--color-accent-violet)] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[var(--color-accent-violet)]/20 transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Save & Validate
          </button>
        </div>
      </div>
    </div>
  );
}
