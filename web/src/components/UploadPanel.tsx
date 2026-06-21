import { useCallback, useEffect, useRef, useState } from 'react';
import {
  File,
  FileText,
  Globe,
  Link2,
  Loader2,
  Upload,
} from 'lucide-react';

interface UploadPanelProps {
  onUpload: (file: File) => Promise<void>;
  onUrlSubmit: (url: string) => Promise<void>;
  isLoading: boolean;
  disabled?: boolean;
}

const ACCEPTED = '.pdf,.docx,.txt,.md,.csv,.json,.xml,.html,.htm,.log,.rtf';

export function UploadPanel({ onUpload, onUrlSubmit, isLoading, disabled }: UploadPanelProps) {
  const [url, setUrl] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const dropZoneRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Stop the browser from opening dropped files in a new tab/window.
  useEffect(() => {
    const blockFileDrop = (e: DragEvent) => {
      if (e.dataTransfer?.types.includes('Files')) {
        e.preventDefault();
      }
    };

    window.addEventListener('dragover', blockFileDrop);
    window.addEventListener('drop', blockFileDrop);
    return () => {
      window.removeEventListener('dragover', blockFileDrop);
      window.removeEventListener('drop', blockFileDrop);
    };
  }, []);

  const handleFiles = useCallback(async (files: FileList | null) => {
    if (!files?.length || disabled || isLoading) return;
    await onUpload(files[0]);
    if (inputRef.current) inputRef.current.value = '';
  }, [onUpload, disabled, isLoading]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    if (!dropZoneRef.current?.contains(e.relatedTarget as Node)) {
      setDragOver(false);
    }
  }, []);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
    await handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const handleUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim() || disabled || isLoading) return;
    await onUrlSubmit(url.trim());
    setUrl('');
  };

  const inactive = disabled || isLoading;

  return (
    <div className="flex h-full flex-col">
      <p className="mb-4 text-xs text-[var(--color-text-muted)]">
        Upload a document or paste a public URL
      </p>

      <div
        ref={dropZoneRef}
        onDragEnter={handleDragOver}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`group relative flex min-h-[220px] flex-1 flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed p-8 transition-all ${
          dragOver
            ? 'border-[var(--color-accent-cyan)] bg-[var(--color-accent-cyan)]/5'
            : 'border-[var(--color-border-subtle)] hover:border-[var(--color-border-accent)] hover:bg-white/[0.02]'
        } ${inactive ? 'opacity-50' : ''}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED}
          disabled={inactive}
          aria-label="Choose a file to upload"
          className="absolute inset-0 z-20 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
          onChange={(e) => { void handleFiles(e.target.files); }}
        />

        <div className="pointer-events-none relative z-10 flex flex-col items-center">
          <div className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl transition-all ${
            dragOver
              ? 'scale-110 bg-[var(--color-accent-cyan)]/20'
              : 'bg-[var(--color-surface-800)] group-hover:bg-[var(--color-accent-cyan)]/10'
          }`}>
            {isLoading ? (
              <Loader2 className="h-6 w-6 animate-spin text-[var(--color-accent-cyan)]" />
            ) : (
              <Upload className="h-6 w-6 text-[var(--color-accent-cyan)]" strokeWidth={1.5} />
            )}
          </div>

          <p className="text-sm font-medium text-[var(--color-text-primary)]">
            Drop your file here
          </p>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            or click anywhere in this area to browse
          </p>

          <span className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[var(--color-accent-cyan)]/10 px-4 py-2 text-xs font-semibold text-[var(--color-accent-cyan)] ring-1 ring-[var(--color-accent-cyan)]/25 transition-all group-hover:bg-[var(--color-accent-cyan)]/20">
            <Upload className="h-3.5 w-3.5" />
            Browse files
          </span>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {[
              { icon: FileText, label: 'PDF' },
              { icon: File, label: 'DOCX' },
              { icon: File, label: 'TXT' },
              { icon: Globe, label: 'URL' },
            ].map(({ icon: Icon, label }) => (
              <span
                key={label}
                className="inline-flex items-center gap-1 rounded-md bg-[var(--color-surface-800)] px-2 py-1 text-[10px] font-medium uppercase tracking-wide text-[var(--color-text-muted)]"
              >
                <Icon className="h-3 w-3" />
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-[var(--color-border-subtle)]" />
        <span className="text-[10px] font-medium uppercase tracking-widest text-[var(--color-text-muted)]">
          or
        </span>
        <div className="h-px flex-1 bg-[var(--color-border-subtle)]" />
      </div>

      <form onSubmit={handleUrl} className="flex gap-2">
        <div className="relative flex-1">
          <Link2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com/article"
            disabled={inactive}
            className="w-full rounded-xl border border-[var(--color-border-subtle)] bg-[var(--color-surface-950)] py-2.5 pl-10 pr-4 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] outline-none transition-colors focus:border-[var(--color-accent-cyan)]/50 disabled:opacity-50"
          />
        </div>
        <button
          type="submit"
          disabled={!url.trim() || inactive}
          className="rounded-xl bg-[var(--color-surface-800)] px-4 py-2.5 text-sm font-medium text-[var(--color-text-primary)] ring-1 ring-[var(--color-border-subtle)] transition-all hover:bg-[var(--color-accent-violet)]/20 hover:ring-[var(--color-accent-violet)]/30 disabled:opacity-40"
        >
          Fetch
        </button>
      </form>
    </div>
  );
}
