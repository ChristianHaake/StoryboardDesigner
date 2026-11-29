// @vitest-environment jsdom
import { act } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import PwaUpdatePrompt from './PwaUpdatePrompt';

const mocks = vi.hoisted(() => ({
  pendingAutosave: false,
  updateServiceWorker: vi.fn(async () => undefined),
}));

vi.mock('virtual:pwa-register/react', async () => {
  const React = await import('react');
  return {
    useRegisterSW: () => ({
      needRefresh: React.useState(true),
      updateServiceWorker: mocks.updateServiceWorker,
    }),
  };
});

vi.mock('../shared/utils/persistence', () => ({
  hasPendingAutosave: () => mocks.pendingAutosave,
}));

beforeEach(() => {
  mocks.pendingAutosave = false;
  mocks.updateServiceWorker.mockClear();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('PwaUpdatePrompt', () => {
  it('announces an update and allows postponing it', () => {
    render(<PwaUpdatePrompt />);
    expect(screen.getByRole('status').textContent).toContain('Eine neue Version ist verfügbar.');
    fireEvent.click(screen.getByRole('button', { name: 'Später' }));
    expect(screen.queryByRole('status')).toBeNull();
    expect(mocks.updateServiceWorker).not.toHaveBeenCalled();
  });

  it('waits for pending autosave before activating the new service worker', async () => {
    vi.useFakeTimers();
    mocks.pendingAutosave = true;
    render(<PwaUpdatePrompt />);
    fireEvent.click(screen.getByRole('button', { name: 'Neu laden' }));
    expect(mocks.updateServiceWorker).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Neu laden' }).hasAttribute('disabled')).toBe(true);
    mocks.pendingAutosave = false;
    await act(async () => {
      await vi.advanceTimersByTimeAsync(250);
    });
    expect(mocks.updateServiceWorker).toHaveBeenCalledExactlyOnceWith(true);
  });
});
