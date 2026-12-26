import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';
import { LiquidNeonButton } from './LiquidNeonButton';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: null,
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#03050c] p-6 text-center text-slate-100">
          <div className="glass-panel max-w-md rounded-3xl p-8">
            <h1 className="font-display gold-metallic-text text-2xl font-bold">
              Something Interrupted the Celebration
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {this.state.errorMessage}
            </p>
            <LiquidNeonButton
              type="button"
              variant="gold"
              particles
              onClick={() => window.location.reload()}
              className="mt-6 min-h-11 px-6 py-2.5 text-sm font-bold"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reload Page
            </LiquidNeonButton>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
