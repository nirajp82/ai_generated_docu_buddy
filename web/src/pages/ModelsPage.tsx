import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, ExternalLink, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api, ApiError } from '../api/client';
import {
  MODEL_GUIDE,
  MODEL_GUIDE_INTRO,
  RECOMMENDED_MODEL,
  scoreColor,
} from '../data/modelGuide';
import type { ModelInfo } from '../types';
import { DEFAULT_MODEL } from '../types';

export function ModelsPage() {
  const [models, setModels] = useState<ModelInfo[]>([]);
  const [currentModel, setCurrentModel] = useState(DEFAULT_MODEL);
  const [status, setStatus] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [sortBy, setSortBy] = useState<'score' | 'category'>('score');

  useEffect(() => {
    Promise.all([api.getModels(), api.getSettings()])
      .then(([m, s]) => {
        setModels(m);
        setCurrentModel(s.model || DEFAULT_MODEL);
      })
      .catch(() => setModels([]));
  }, []);

  const sortedGuide = useMemo(() => {
    const list = [...MODEL_GUIDE];
    if (sortBy === 'score') return list.sort((a, b) => b.docuBuddyScore - a.docuBuddyScore);
    return list.sort((a, b) => a.category.localeCompare(b.category));
  }, [sortBy]);

  const selectModel = async (modelId: string) => {
    setSaving(true);
    setStatus(null);
    try {
      await api.saveModel(modelId);
      setCurrentModel(modelId);
      localStorage.setItem('docubuddy-model', modelId);
      window.opener?.postMessage({ type: 'docubuddy-model-changed', model: modelId }, '*');
      setStatus(`Model set to ${models.find((m) => m.id === modelId)?.label ?? modelId}. You can close this tab and return to DocuBuddy.`);
    } catch (err) {
      setStatus(err instanceof ApiError ? err.message : 'Failed to save model.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mesh-bg min-h-screen">
      <header className="border-b border-[var(--color-border-subtle)] bg-[var(--color-surface-900)]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <Sparkles className="h-5 w-5 text-[var(--color-accent-cyan)]" />
            <div>
              <h1 className="text-lg font-semibold text-[var(--color-text-primary)]">
                DocuBuddy Model Comparison
              </h1>
              <p className="text-xs text-[var(--color-text-muted)]">
                Free OpenRouter models · pick what fits your documents
              </p>
            </div>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--color-border-subtle)] px-3 py-2 text-xs text-[var(--color-text-secondary)] hover:border-[var(--color-accent-cyan)]/30 hover:text-[var(--color-accent-cyan)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to DocuBuddy
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <section className="glass-panel gradient-border mb-8 rounded-2xl p-6 md:p-8">
          <h2 className="text-xl font-semibold text-[var(--color-text-primary)]">
            {MODEL_GUIDE_INTRO.title}
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[var(--color-text-secondary)]">
            {MODEL_GUIDE_INTRO.summary}
          </p>
          <p className="mt-3 text-sm text-[var(--color-accent-emerald)]">
            ★ {MODEL_GUIDE_INTRO.recommendation}
          </p>
          <p className="mt-2 text-xs text-[var(--color-text-muted)]">{MODEL_GUIDE_INTRO.tip}</p>
          <p className="mt-4 font-mono text-[10px] uppercase tracking-widest text-[var(--color-accent-cyan)]">
            Current selection: {models.find((m) => m.id === currentModel)?.label ?? currentModel}
          </p>
        </section>

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
            Model details
          </h3>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'score' | 'category')}
            className="rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface-850)] px-3 py-1.5 text-xs text-[var(--color-text-secondary)]"
          >
            <option value="score">Sort by DocuBuddy score</option>
            <option value="category">Sort by category</option>
          </select>
        </div>

        <div className="mb-10 grid gap-4 md:grid-cols-2">
          {sortedGuide.map((model) => {
            const isActive = currentModel === model.id;
            const isRecommended = model.id === RECOMMENDED_MODEL;
            return (
              <article
                key={model.id}
                className={`rounded-xl border p-5 transition-all ${
                  isActive
                    ? 'border-[var(--color-accent-cyan)]/40 bg-[var(--color-accent-cyan)]/5 shadow-[0_0_30px_rgba(34,211,238,0.08)]'
                    : 'border-[var(--color-border-subtle)] bg-[var(--color-surface-900)]/60'
                }`}
              >
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div>
                    <h4 className="font-semibold text-[var(--color-text-primary)]">
                      {model.label}
                      {isRecommended && (
                        <span className="ml-2 text-[10px] font-medium uppercase text-[var(--color-accent-emerald)]">
                          Recommended
                        </span>
                      )}
                    </h4>
                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">{model.category}</p>
                  </div>
                  <span
                    className="rounded-lg px-2 py-1 text-sm font-bold"
                    style={{ color: scoreColor(model.docuBuddyScore) }}
                  >
                    {model.docuBuddyScore}
                  </span>
                </div>
                <p className="text-sm text-[var(--color-text-secondary)]">{model.simpleDescription}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-[10px] uppercase tracking-wide text-[var(--color-text-muted)]">
                  <span>{model.speed}</span>
                  <span>·</span>
                  <span>{model.quality}</span>
                  <span>·</span>
                  <span>{model.contextSize}</span>
                </div>
                <button
                  type="button"
                  disabled={saving || isActive}
                  onClick={() => selectModel(model.id)}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[var(--color-accent-cyan)]/10 px-4 py-2 text-xs font-semibold text-[var(--color-accent-cyan)] ring-1 ring-[var(--color-accent-cyan)]/20 transition-all hover:bg-[var(--color-accent-cyan)]/20 disabled:opacity-50"
                >
                  {isActive ? <Check className="h-3.5 w-3.5" /> : null}
                  {isActive ? 'Currently selected' : 'Use this model'}
                </button>
              </article>
            );
          })}
        </div>

        <section className="glass-panel gradient-border rounded-2xl p-6 md:p-8">
          <div className="mb-6 flex items-center justify-between gap-3">
            <h3 className="text-lg font-semibold text-[var(--color-text-primary)]">
              Comparison summary
            </h3>
            <a
              href="https://openrouter.ai/models?q=free"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-[var(--color-accent-violet)] hover:underline"
            >
              OpenRouter free models
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[var(--color-border-subtle)]">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-[var(--color-surface-850)] text-[10px] uppercase tracking-wider text-[var(--color-text-muted)]">
                <tr>
                  <th className="px-4 py-3">Model</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Score</th>
                  <th className="px-4 py-3">Speed</th>
                  <th className="px-4 py-3">Quality</th>
                  <th className="px-4 py-3">Context</th>
                  <th className="px-4 py-3">Best for</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {sortedGuide.map((model) => (
                  <tr
                    key={model.id}
                    className={`border-t border-[var(--color-border-subtle)] ${
                      currentModel === model.id ? 'bg-[var(--color-accent-cyan)]/5' : ''
                    }`}
                  >
                    <td className="px-4 py-3 font-medium text-[var(--color-text-primary)]">
                      {model.label}
                    </td>
                    <td className="px-4 py-3 text-[var(--color-text-secondary)]">{model.category}</td>
                    <td className="px-4 py-3 font-semibold" style={{ color: scoreColor(model.docuBuddyScore) }}>
                      {model.docuBuddyScore}
                    </td>
                    <td className="px-4 py-3 text-[var(--color-text-secondary)]">{model.speed}</td>
                    <td className="px-4 py-3 text-[var(--color-text-secondary)]">{model.quality}</td>
                    <td className="px-4 py-3 text-[var(--color-text-secondary)]">{model.contextSize}</td>
                    <td className="px-4 py-3 text-xs text-[var(--color-text-muted)]">
                      {model.bestFor.slice(0, 2).join(', ')}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        disabled={saving || currentModel === model.id}
                        onClick={() => selectModel(model.id)}
                        className="rounded-md border border-[var(--color-border-subtle)] px-2.5 py-1 text-[10px] font-medium uppercase tracking-wide text-[var(--color-accent-cyan)] hover:border-[var(--color-accent-cyan)]/30 disabled:opacity-40"
                      >
                        {currentModel === model.id ? 'Active' : 'Select'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {status && (
          <p className="mt-6 rounded-xl border border-[var(--color-accent-emerald)]/20 bg-[var(--color-accent-emerald)]/10 px-4 py-3 text-sm text-[var(--color-accent-emerald)]">
            {status}
          </p>
        )}
      </main>
    </div>
  );
}
