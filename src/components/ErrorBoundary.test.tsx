import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary';

function Bomb(): never {
  throw new Error('boom');
}

describe('ErrorBoundary', () => {
  it('renders children untouched when nothing throws', () => {
    render(
      <ErrorBoundary>
        <p>All good here</p>
      </ErrorBoundary>,
    );
    expect(screen.getByText('All good here')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows a reloadable alert and logs the crash when a child throws', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <Bomb />
      </ErrorBoundary>,
    );

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('This page ran into a problem.');
    expect(
      screen.getByRole('heading', { level: 1, name: 'This page ran into a problem.' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Reload Quire' })).toHaveAttribute(
      'href',
      import.meta.env.BASE_URL,
    );
    expect(consoleError).toHaveBeenCalledWith(
      'Quire crashed while rendering',
      expect.any(Error),
      expect.anything(),
    );
  });
});
