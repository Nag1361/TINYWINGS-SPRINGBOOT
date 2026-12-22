import { Component } from 'react';
import { RefreshCw } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    // Intentionally omit raw error stack/state logging in production UI.
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="min-h-screen bg-[#F8F3EA] text-[#28372F] flex items-center justify-center px-4"
        >
          <div className="max-w-md w-full rounded-3xl bg-[#FFFCF7] border border-sage-200 p-8 text-center shadow-sm space-y-4">
            <h1 className="font-display text-2xl font-medium">Something went quietly wrong</h1>
            <p className="text-sm text-muted leading-relaxed">
              Tiny Wings encountered an unexpected display error. Your saved family records are safe.
              Reload the page to continue.
            </p>
            <div className="flex items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={this.handleReload}
                className="inline-flex items-center gap-2 rounded-xl bg-sage-700 hover:bg-sage-800 px-5 py-2.5 text-sm font-semibold text-[#FFFCF7] cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" />
                Reload Page
              </button>
              <a
                href="/"
                className="inline-flex items-center rounded-xl border border-sage-200 bg-white px-4 py-2.5 text-sm font-medium text-ink hover:bg-sage-50"
              >
                Home
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
