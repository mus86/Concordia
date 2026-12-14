import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'An unexpected application error occurred.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Uncaught ErrorBoundary error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FAF9F7] p-6 text-[#111827]">
          <div className="max-w-md rounded-2xl border border-[#EAE3DA] bg-white p-6 text-center shadow-lg">
            <h2 className="font-display text-xl font-bold text-[#D94E1F]">
              Portal Notice
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#4B5563]">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-lg bg-[#D94E1F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B83B14]"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
