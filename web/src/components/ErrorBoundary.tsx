import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertCircle } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('DocuBuddy render error:', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="mx-auto flex max-w-lg flex-col items-center gap-4 px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10">
            <AlertCircle className="h-6 w-6 text-red-400" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">
              {this.props.fallbackTitle ?? 'Something went wrong'}
            </h2>
            <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
              {this.state.error.message}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem('react-resizable-panels:docubuddy-panel-layout:source,chat,insights');
              localStorage.removeItem('react-resizable-panels:docubuddy-panel-layout');
              window.location.reload();
            }}
            className="rounded-lg bg-[var(--color-accent-cyan)]/10 px-4 py-2 text-sm font-medium text-[var(--color-accent-cyan)] ring-1 ring-[var(--color-accent-cyan)]/25"
          >
            Reset layout and reload
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
