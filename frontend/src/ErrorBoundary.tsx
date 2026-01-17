import { Component, ReactNode, ErrorInfo } from 'react';
import { Link } from 'react-router-dom';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Frontend Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-2xl">
            <div className="text-amber-400 text-6xl mb-4">⚠️</div>
            <h1 className="text-3xl font-bold text-white mb-4">Something went wrong.</h1>
            <p className="text-gray-400 mb-6">
              {this.state.error?.message || 'An unexpected error occurred.'}
            </p>
            <div className="space-x-4">
              <button
                onClick={() => window.location.reload()}
                className="px-6 py-3 bg-amber-600 text-white rounded-full hover:bg-amber-700 transition"
              >
                ↻ Reload
              </button>
              <Link
                to="/"
                className="px-6 py-3 bg-gray-800 text-amber-300 rounded-full hover:bg-gray-700 transition"
              >
                ← Home
              </Link>
            </div>
            <details className="mt-8 text-left text-gray-500 text-sm bg-gray-800/30 p-4 rounded">
              <summary className="cursor-pointer">Show technical details</summary>
              <pre className="mt-2 overflow-auto">{this.state.error?.stack}</pre>
            </details>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;