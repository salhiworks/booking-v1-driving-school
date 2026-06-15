import { Component, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Logo } from './Logo';

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: any) {
    // eslint-disable-next-line no-console
    console.error('[DriveWell] Render error:', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-ink-50 px-6 py-12">
          <div className="mx-auto max-w-2xl rounded-3xl border border-ink-100 bg-white p-8 shadow-elevated">
            <div className="flex items-center justify-between">
              <Logo />
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
                <AlertTriangle className="h-3.5 w-3.5" /> Render error
              </span>
            </div>
            <h1 className="display-font mt-6 text-2xl font-extrabold tracking-tight text-ink-900">
              The page hit an unexpected error.
            </h1>
            <p className="mt-2 text-sm text-ink-600">
              This usually happens after a configuration change or a stale build. Try a hard
              refresh, or check the browser console for details.
            </p>
            <pre className="mt-5 max-h-48 overflow-auto rounded-xl border border-ink-100 bg-ink-950 px-4 py-3 text-[11px] leading-relaxed text-emerald-200">
              {String(this.state.error?.message ?? this.state.error)}
            </pre>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={() => window.location.reload()}
                className="btn-primary"
              >
                <RefreshCw className="h-4 w-4" />
                Reload page
              </button>
              <a href="/" className="btn-secondary">
                Go to homepage
              </a>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
