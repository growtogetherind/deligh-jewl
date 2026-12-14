import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
          <div className="w-16 h-16 rounded-full bg-gold-100 border border-gold-200 flex items-center justify-center text-gold-600 text-2xl mb-4 font-serif">
            ✦
          </div>
          <h2 className="text-2xl font-serif font-bold text-stone-900 mb-2">Something went wrong</h2>
          <p className="text-sm text-stone-500 max-w-md mb-6 font-light">
            We encountered an unexpected issue while loading this page. Please try refreshing.
          </p>
          <div className="flex items-center gap-3">
            <button
              onClick={this.handleReset}
              className="px-6 py-2.5 rounded-full border border-stone-200 text-stone-700 font-medium text-xs hover:bg-stone-50 transition uppercase tracking-wider"
            >
              Try Again
            </button>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 rounded-full bg-stone-900 text-white font-semibold text-xs hover:bg-gold-500 hover:text-stone-950 transition uppercase tracking-wider shadow-sm"
            >
              Refresh Page
            </button>
          </div>

          {import.meta.env.DEV && this.state.error && (
            <details className="mt-8 text-left max-w-lg bg-stone-100 p-4 rounded-xl text-[11px] font-mono text-rose-700 overflow-x-auto border border-stone-200">
              <summary className="cursor-pointer font-bold mb-2">Technical Error Details</summary>
              <pre>{this.state.error.toString()}</pre>
              <pre className="mt-2 text-stone-600">{this.state.error.stack}</pre>
            </details>
          )}
        </div>
      );
    }
    return this.props.children;
  }
}
