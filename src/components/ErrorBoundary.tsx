import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Quire crashed while rendering', error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="container">
        <div className="empty-state" role="alert">
          <p className="eyebrow">Something went wrong</p>
          <h1 className="empty-state__title">This page ran into a problem.</h1>
          <p className="serif-lead empty-state__lead">
            An unexpected error interrupted the page. Reloading usually puts things right; your
            reading list is still stored in this browser.
          </p>
          <div className="empty-state__actions">
            <a className="btn btn--primary" href={import.meta.env.BASE_URL}>
              Reload Quire
            </a>
          </div>
        </div>
      </div>
    );
  }
}
