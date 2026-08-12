import { Component } from 'react';
import Icon from '../../ui/Icon.jsx';
import Button from '../../ui/Button.jsx';

/**
 * Top-level render-crash safety net. React only offers this via a class
 * component (no hook equivalent for getDerivedStateFromError/
 * componentDidCatch). Distinct from ServerErrorPage/StatusErrorPage, which
 * handle a *caught* API failure — this only fires when a component throws
 * during render, which would otherwise unmount the whole tree to a blank
 * white screen. A full reload (not client-side navigation) is the
 * recovery action since the error may originate from stale/corrupted
 * client state that routing alone wouldn't clear.
 */
class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('Unhandled render error caught by ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3 text-center">
          <Icon name="error" className="text-5xl text-outline-variant" />
          <p className="text-sm font-bold uppercase tracking-widest text-outline">
            Error
          </p>
          <h1 className="text-2xl font-semibold text-primary">
            Something Went Wrong
          </h1>
          <p className="max-w-sm text-sm text-on-surface-variant">
            An unexpected error occurred and this page can&apos;t continue.
            Reloading usually resolves it.
          </p>
          <Button className="mt-2" onClick={() => window.location.reload()}>
            Reload Page
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
