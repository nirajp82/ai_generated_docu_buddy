import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, BookOpen, HelpCircle, Settings, X } from 'lucide-react';
import { api, ApiError } from './api/client';
import { ChatPanel } from './components/ChatPanel';
import { Header } from './components/Header';
import { ErrorBoundary } from './components/ErrorBoundary';
import { InsightsPanel, type InsightMode } from './components/InsightsPanel';
import { ResizableWorkspace } from './components/ResizableWorkspace';
import { SettingsModal } from './components/SettingsModal';
import { SetupGuidePanel } from './components/SetupGuidePanel';
import { SourcePanel } from './components/SourcePanel';
import { UploadPanel } from './components/UploadPanel';
import {
  applyTheme,
  getStoredTheme,
  saveTheme,
  useThemeListener,
  type ThemePreference,
} from './hooks/useTheme';
import {
  defaultSettings,
  resolveModel,
  type AppSettings,
  type ChatMessage,
  type DocumentSession,
  type HealthStatus,
  type ModelInfo,
} from './types';

type LoadingType = InsightMode | 'chat' | 'upload' | null;

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [models, setModels] = useState<ModelInfo[]>([]);
  const [modelBusy, setModelBusy] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [session, setSession] = useState<DocumentSession | null>(null);
  const [insightContent, setInsightContent] = useState<string | null>(null);
  const [insightMode, setInsightMode] = useState<InsightMode>(null);
  const [loading, setLoading] = useState<LoadingType>(null);
  const [error, setError] = useState<string | null>(null);
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [configFileName, setConfigFileName] = useState('openrouter.local.json');
  const [theme, setTheme] = useState<ThemePreference>(getStoredTheme);

  useEffect(() => {
    applyTheme(theme);
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    if (theme !== 'system') return;
    return useThemeListener(() => applyTheme('system'));
  }, [theme]);

  const loadHealth = useCallback(async () => {
    try {
      const h = await api.health();
      setHealth(h);
      setConfigFileName(h.configFileName);

      const knownModels = await api.getModels().catch(() => []);
      setModels(knownModels);
      const knownIds = new Set(knownModels.map((m) => m.id));
      const serverModel = h.configuredModel ?? defaultSettings().model;
      const normalized = knownIds.has(serverModel) ? serverModel : defaultSettings().model;

      setSettings((prev) => ({
        ...prev,
        model: normalized,
        useCustomModel: false,
        customModel: '',
      }));
    } catch {
      setHealth(null);
    }
  }, []);

  useEffect(() => {
    loadHealth();
  }, [loadHealth]);

  useEffect(() => {
    if (health && !health.hasApiKey) {
      const timer = setTimeout(() => setShowSettings(true), 800);
      return () => clearTimeout(timer);
    }
  }, [health]);

  const aiReady = health?.hasApiKey && health?.isKeyValid;

  const requireApiKey = useCallback(() => {
    if (!health?.hasApiKey) {
      setError(
        `OpenRouter API key is not configured. Add it to ${configFileName} in the API folder, or open Settings.`
      );
      setShowSettings(true);
      return false;
    }
    if (!health.isKeyValid) {
      setError(health.message ?? 'OpenRouter API key is invalid. Update it in Settings.');
      setShowSettings(true);
      return false;
    }
    return true;
  }, [health, configFileName]);

  const handleError = (err: unknown) => {
    const msg = err instanceof ApiError ? err.message : 'An unexpected error occurred.';
    setError(msg);
  };

  const refreshSession = async (id: string) => {
    const updated = await api.getSession(id);
    setSession(updated);
    return updated;
  };

  const handleUpload = async (file: File) => {
    if (!requireApiKey()) return;
    setLoading('upload');
    setError(null);
    try {
      const result = await api.uploadFile(file);
      const s = await api.getSession(result.sessionId);
      setSession(s);
      setInsightContent(null);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(null);
    }
  };

  const handleUrl = async (url: string) => {
    if (!requireApiKey()) return;
    setLoading('upload');
    setError(null);
    try {
      const result = await api.ingestUrl(url);
      const s = await api.getSession(result.sessionId);
      setSession(s);
      setInsightContent(null);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(null);
    }
  };

  const handleSendMessage = async (message: string) => {
    if (!session || !requireApiKey()) return;
    setLoading('chat');
    setError(null);

    const optimistic: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: message,
      timestamp: new Date().toISOString(),
    };
    setSession((prev) => prev ? { ...prev, messages: [...prev.messages, optimistic] } : prev);

    try {
      await api.sendMessage(session.id, message);
      await refreshSession(session.id);
    } catch (err) {
      setSession((prev) =>
        prev ? { ...prev, messages: prev.messages.filter((m) => m.id !== optimistic.id) } : prev
      );
      handleError(err);
    } finally {
      setLoading(null);
    }
  };

  const handleSelectModel = useCallback(async (modelId: string) => {
    const next: AppSettings = {
      ...settings,
      model: modelId,
      useCustomModel: false,
      customModel: '',
    };
    setSettings(next);
    localStorage.setItem('docubuddy-model', modelId);
    if (health?.hasApiKey && health.isKeyValid) {
      setModelBusy(true);
      setError(null);
      try {
        await api.saveModel(modelId);
        await loadHealth();
      } catch (err) {
        handleError(err);
      } finally {
        setModelBusy(false);
      }
    } else {
      setShowSettings(true);
    }
  }, [settings, health, loadHealth]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.data?.type === 'docubuddy-model-changed' && typeof event.data.model === 'string') {
        handleSelectModel(event.data.model);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [handleSelectModel]);

  const handleDocSummary = async () => {
    if (!session || !requireApiKey()) return;
    setLoading('document-summary');
    setInsightMode('document-summary');
    setError(null);
    try {
      const result = await api.summarizeDocument(session.id);
      setInsightContent(result.content);
      await refreshSession(session.id);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(null);
    }
  };

  const handleChatSummary = async () => {
    if (!session || !requireApiKey()) return;
    setLoading('chat-summary');
    setInsightMode('chat-summary');
    setError(null);
    try {
      const result = await api.summarizeChat(session.id);
      setInsightContent(result.content);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(null);
    }
  };

  const handleFaq = async () => {
    if (!session || !requireApiKey()) return;
    setLoading('faq');
    setInsightMode('faq');
    setError(null);
    try {
      const result = await api.generateFaq(session.id);
      setInsightContent(result.content);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(null);
    }
  };

  const handleDelete = async () => {
    if (!session) return;
    try {
      await api.deleteSession(session.id);
      setSession(null);
      setInsightContent(null);
    } catch (err) {
      handleError(err);
    }
  };

  const handleSaveSettings = async (s: AppSettings) => {
    const model = resolveModel(s);
    await api.saveSettings(s.apiKey, model);
    setSettings({ ...s, model });
    await loadHealth();
  };

  const openModelComparison = () => {
    window.open('/models', '_blank', 'noopener,noreferrer');
  };

  const handleNewDocument = () => {
    setSession(null);
    setInsightContent(null);
    setError(null);
  };

  const isBusy = loading !== null;

  return (
    <div className={`mesh-bg flex flex-col ${session ? 'h-dvh max-h-dvh overflow-hidden' : 'min-h-screen'}`}>
      <Header
        hasApiKey={!!aiReady}
        onOpenSettings={() => setShowSettings(true)}
        onOpenModelGuide={openModelComparison}
        onNewDocument={handleNewDocument}
        hasSession={!!session}
        theme={theme}
        onThemeChange={setTheme}
        models={models}
        currentModel={resolveModel(settings)}
        onModelChange={handleSelectModel}
        modelBusy={modelBusy}
      />

      {health && !health.hasApiKey && (
        <div className="mx-auto mt-4 w-full max-w-[1600px] px-6 animate-fade-in">
          <div className="alert-amber flex items-start gap-3 rounded-xl border px-4 py-3 text-sm text-amber-200">
            <Settings className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="flex-1">
              <p className="font-medium">OpenRouter API key required</p>
              <p className="mt-1 text-amber-200/80">
                {health.message ?? `Add your key to ${configFileName} or open Settings to configure and validate.`}
              </p>
            </div>
            <button
              onClick={() => setShowSettings(true)}
              className="shrink-0 rounded-lg bg-amber-500/20 px-3 py-1.5 text-xs font-medium hover:bg-amber-500/30"
            >
              Open Settings
            </button>
          </div>
        </div>
      )}

      {health?.hasApiKey && !health.isKeyValid && (
        <div className="mx-auto mt-4 w-full max-w-[1600px] px-6 animate-fade-in">
          <div className="alert-red flex items-start gap-3 rounded-xl border px-4 py-3 text-sm text-red-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="flex-1">
              <p className="font-medium">OpenRouter key validation failed</p>
              <p className="mt-1 text-red-300/80">{health.message}</p>
            </div>
            <button
              onClick={() => setShowSettings(true)}
              className="shrink-0 rounded-lg bg-red-500/20 px-3 py-1.5 text-xs font-medium hover:bg-red-500/30"
            >
              Fix in Settings
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="mx-auto mt-4 flex w-full max-w-[1600px] items-center gap-3 px-6 animate-fade-in">
          <div className="flex flex-1 items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span className="flex-1">{error}</span>
            <button onClick={() => setError(null)} className="shrink-0 rounded p-1 hover:bg-red-500/10">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <main className={`mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-4 p-4 md:p-6 lg:gap-6 ${session ? 'min-h-0 overflow-y-auto lg:overflow-hidden' : ''}`}>
        {!session ? (
          <div className="flex flex-1 flex-col items-center justify-center py-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-8 text-center"
            >
              <h2 className="bg-gradient-to-r from-[var(--color-text-primary)] via-[var(--color-accent-cyan)] to-[var(--color-accent-violet)] bg-clip-text text-3xl font-bold tracking-tight text-transparent md:text-4xl">
                Understand any document in seconds
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm text-[var(--color-text-secondary)] md:text-base">
                Upload a PDF, DOCX, or web page — then summarize, analyze, and ask questions with source-aware AI.
              </p>
            </motion.div>

            {health && !health.hasApiKey && (
              <div className="mb-8 w-full max-w-2xl">
                <SetupGuidePanel onOpenSettings={() => setShowSettings(true)} />
              </div>
            )}

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="glass-panel gradient-border w-full max-w-xl rounded-2xl p-6 md:p-8"
            >
              <UploadPanel
                onUpload={handleUpload}
                onUrlSubmit={handleUrl}
                isLoading={loading === 'upload'}
                disabled={!aiReady}
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.25 }}
              className="mt-8 grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4"
            >
              {[
                { label: 'PDF & DOCX', desc: 'Extract & analyze', icon: '📄' },
                { label: 'Web Pages', desc: 'Fetch public URLs', icon: '🌐' },
                { label: 'ChatBuddy', desc: 'Source-aware Q&A', icon: '💬' },
              ].map((item, i) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.08 }}
                  className="feature-card rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-900)]/50 p-4 text-center transition-all hover:border-[var(--color-border-accent)] hover:shadow-lg"
                >
                  <span className="text-2xl">{item.icon}</span>
                  <p className="mt-2 text-sm font-semibold text-[var(--color-text-primary)]">{item.label}</p>
                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">{item.desc}</p>
                </motion.div>
              ))}
            </motion.div>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={openModelComparison}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-900)]/60 px-4 py-2.5 text-sm text-[var(--color-text-secondary)] transition-all hover:border-[var(--color-accent-violet)]/30 hover:text-[var(--color-accent-violet)]"
              >
                <HelpCircle className="h-4 w-4" />
                Compare free models
              </button>
              <a
                href="/docs/TUTORIAL.md"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-900)]/60 px-4 py-2.5 text-sm text-[var(--color-text-secondary)] transition-all hover:border-[var(--color-accent-cyan)]/30 hover:text-[var(--color-accent-cyan)]"
              >
                <BookOpen className="h-4 w-4" />
                Read tutorial
              </a>
            </div>
          </div>
        ) : (
          <ErrorBoundary fallbackTitle="Workspace failed to load">
            <ResizableWorkspace
              key={session.id}
              source={<SourcePanel session={session} onDelete={handleDelete} />}
              chat={
                <ChatPanel
                  messages={session.messages ?? []}
                  onSend={handleSendMessage}
                  isLoading={loading === 'chat'}
                  documentTitle={session.title}
                />
              }
              insights={
                <InsightsPanel
                  mode={insightMode}
                  content={insightContent ?? session.summary ?? null}
                  isLoading={isBusy && loading !== 'chat'}
                  loadingMode={
                    loading === 'document-summary' ||
                    loading === 'chat-summary' ||
                    loading === 'faq'
                      ? loading
                      : null
                  }
                  onGenerateDocumentSummary={handleDocSummary}
                  onGenerateChatSummary={handleChatSummary}
                  onGenerateFaq={handleFaq}
                  hasMessages={(session.messages ?? []).length > 0}
                />
              }
            />
          </ErrorBoundary>
        )}
      </main>

      <footer className="shrink-0 border-t border-[var(--color-border-subtle)] py-5 text-center">
        <p className="text-xs text-[var(--color-text-muted)]">
          DocuBuddy · Enterprise Document Intelligence · ASP.NET Core & React
        </p>
        <p className="mt-1.5 text-xs text-[var(--color-text-muted)]">
          Setup: copy <code className="text-[var(--color-accent-cyan)]">openrouter.local.json.example</code> →{' '}
          <code className="text-[var(--color-accent-cyan)]">openrouter.local.json</code> in{' '}
          <code className="text-[var(--color-text-muted)]">src/DocuBuddy.Api/</code>
          {' · '}
          See <code className="text-[var(--color-text-muted)]">docs/TUTORIAL.md</code>
        </p>
      </footer>

      {showSettings && (
        <SettingsModal
          settings={settings}
          configFileName={configFileName}
          maskedApiKey={health?.maskedApiKey}
          hasExistingKey={!!health?.hasApiKey}
          onSave={handleSaveSettings}
          onClose={() => setShowSettings(false)}
          onOpenModelGuide={openModelComparison}
        />
      )}
    </div>
  );
}
