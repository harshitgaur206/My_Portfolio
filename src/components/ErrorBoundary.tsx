import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Handled gracefully with reload recovery UI
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="flex min-h-[70svh] flex-col items-center justify-center bg-bg px-6 py-24 text-center">
          <p className="font-mono-label text-star">Recovery Mode</p>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Something didn&apos;t load cleanly.
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
            A network interruption or stale bundle likely caused this view to fail. Reloading usually resolves it right away.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-7 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-hover"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reload page</span>
          </button>
        </section>
      );
    }

    return this.props.children;
  }
}
