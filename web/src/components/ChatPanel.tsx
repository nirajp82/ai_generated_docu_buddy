import { useEffect, useRef, useState } from 'react';
import { Bot, Loader2, Send, User } from 'lucide-react';
import type { ChatMessage } from '../types';
import { MarkdownContent } from './MarkdownContent';

interface ChatPanelProps {
  messages: ChatMessage[];
  onSend: (message: string) => Promise<void>;
  isLoading: boolean;
  disabled?: boolean;
  documentTitle?: string;
}

export function ChatPanel({ messages, onSend, isLoading, disabled, documentTitle }: ChatPanelProps) {
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading || disabled) return;
    const msg = input.trim();
    setInput('');
    await onSend(msg);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Bot className="h-4 w-4 text-[var(--color-accent-violet)]" />
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
              ChatBuddy
            </h2>
          </div>
          {documentTitle && (
            <p className="mt-1 truncate text-xs text-[var(--color-text-muted)]">
              Reading: <span className="text-[var(--color-text-secondary)]">{documentTitle}</span>
            </p>
          )}
        </div>
        <span className="rounded-full bg-[var(--color-accent-violet)]/10 px-2.5 py-1 text-[10px] font-medium text-[var(--color-accent-violet)] ring-1 ring-[var(--color-accent-violet)]/20">
          Source-aware
        </span>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-950)]/50 p-4">
        {messages.length === 0 && !isLoading && (
          <div className="flex h-full min-h-[200px] flex-col items-center justify-center text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-accent-violet)]/10">
              <Bot className="h-6 w-6 text-[var(--color-accent-violet)]" />
            </div>
            <p className="text-sm font-medium text-[var(--color-text-secondary)]">
              Ask anything about your document
            </p>
            <p className="mt-1 max-w-xs text-xs text-[var(--color-text-muted)]">
              ChatBuddy reads your source and answers with context-aware precision.
            </p>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`animate-fade-in flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
              msg.role === 'user'
                ? 'bg-[var(--color-accent-cyan)]/15 text-[var(--color-accent-cyan)]'
                : 'bg-[var(--color-accent-violet)]/15 text-[var(--color-accent-violet)]'
            }`}>
              {msg.role === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
            </div>
            <div className={`max-w-[85%] rounded-2xl px-4 py-3 ${
              msg.role === 'user'
                ? 'bg-[var(--color-accent-cyan)]/10 ring-1 ring-[var(--color-accent-cyan)]/15'
                : 'bg-[var(--color-surface-800)] ring-1 ring-[var(--color-border-subtle)]'
            }`}>
              {msg.role === 'assistant' ? (
                <MarkdownContent content={msg.content} />
              ) : (
                <p className="text-sm leading-relaxed text-[var(--color-text-primary)]">{msg.content}</p>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-3 animate-fade-in">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-accent-violet)]/15">
              <Bot className="h-4 w-4 text-[var(--color-accent-violet)]" />
            </div>
            <div className="flex items-center gap-2 rounded-2xl bg-[var(--color-surface-800)] px-4 py-3 ring-1 ring-[var(--color-border-subtle)]">
              <Loader2 className="h-4 w-4 animate-spin text-[var(--color-accent-violet)]" />
              <span className="typing-dots text-sm text-[var(--color-text-muted)]">
                Thinking<span>.</span><span>.</span><span>.</span>
              </span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={disabled ? 'Upload a document first...' : 'Ask ChatBuddy a question...'}
          disabled={disabled || isLoading}
          className="flex-1 rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-950)] px-4 py-3 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] outline-none transition-colors focus:border-[var(--color-accent-violet)]/50 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading || disabled}
          className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--color-accent-violet)] to-[var(--color-accent-cyan)] text-white shadow-lg shadow-[var(--color-accent-violet)]/20 transition-all hover:scale-105 disabled:opacity-40 disabled:hover:scale-100"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
