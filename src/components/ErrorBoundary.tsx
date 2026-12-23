import { Component, type ErrorInfo, type ReactNode } from 'react';
import { clearChunkReloadFlag, isChunkLoadError } from '../lib/lazyWithRetry';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = { hasError: false, error: null };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Portfolio render error:', error, info);
  }

  private handleReload = () => {
    clearChunkReloadFlag();
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      const staleChunk = isChunkLoadError(this.state.error);
      const detail = this.state.error?.message?.trim();

      return (
        <main className="min-h-[100dvh] bg-[#12111b] text-[#f5f0e7] flex items-center justify-center p-6">
          <div className="pixel-panel max-w-md w-full p-6 space-y-4">
            <h1 className="font-pixel text-sm text-[#e8944f]">
              {staleChunk ? 'Updated build available' : 'Something broke'}
            </h1>
            <p className="text-sm text-[#d6cfe0] leading-relaxed">
              {staleChunk ? (
                'This tab had an older build cached while new files were deployed. Reload to load the latest version.'
              ) : (
                <>
                  The interactive house hit an unexpected error. You can reload the page or
                  reach Vishwajeet directly at{' '}
                  <a
                    href="mailto:vishwajeetborade@gmail.com"
                    className="text-[#e8944f] underline"
                  >
                    vishwajeetborade@gmail.com
                  </a>
                  .
                </>
              )}
            </p>
            {detail && (
              <details className="text-[11px] font-mono-code text-[#bbb3c9] bg-[#181624] border border-[#3e3857] rounded-[2px] px-3 py-2">
                <summary className="cursor-pointer select-none">Error details</summary>
                <p className="mt-1.5 break-words text-[#e6dfd3]">{detail}</p>
              </details>
            )}
            <button
              type="button"
              onClick={this.handleReload}
              className="pixel-btn pixel-btn-accent px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              Reload portfolio
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
