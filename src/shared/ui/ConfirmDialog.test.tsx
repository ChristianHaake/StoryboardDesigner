// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import ConfirmDialog from './ConfirmDialog';
import { confirmAction, useConfirmStore } from './confirm';

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open');
  };
  useConfirmStore.setState({ request: null });
});

afterEach(() => {
  cleanup();
  useConfirmStore.setState({ request: null });
  vi.restoreAllMocks();
});

describe('ConfirmDialog', () => {
  it('opens for a request and resolves false when cancelled', async () => {
    render(<ConfirmDialog />);
    const answer = confirmAction('Projekt löschen?', 'Löschen');
    const dialog = await screen.findByRole('alertdialog');
    expect(dialog.hasAttribute('open')).toBe(true);
    expect(dialog.getAttribute('aria-labelledby')).toBeTruthy();
    expect(screen.getByText('Projekt löschen?')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Abbrechen' }));
    expect(await answer).toBe(false);
    expect(screen.queryByRole('alertdialog')).toBeNull();
  });

  it('returns to an explicit pointer trigger even when it was not focused', async () => {
    render(
      <>
        <input aria-label="Previous field" />
        <button
          onClick={(event) =>
            void confirmAction('Projekt ersetzen?', 'Ersetzen', event.currentTarget)
          }
        >
          Example
        </button>
        <ConfirmDialog />
      </>,
    );
    const previous = screen.getByRole('textbox', { name: 'Previous field' });
    const trigger = screen.getByRole('button', { name: 'Example' });
    previous.focus();
    // fireEvent.click, like pointer activation in Safari, does not focus a button.
    fireEvent.click(trigger);
    const cancel = await screen.findByRole('button', { name: 'Abbrechen' });
    expect(document.activeElement).toBe(cancel);
    fireEvent.click(cancel);
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('resolves true only for the explicit confirmation', async () => {
    render(<ConfirmDialog />);
    const answer = confirmAction('Projekt löschen?', 'Löschen');
    fireEvent.click(await screen.findByRole('button', { name: 'Löschen' }));
    expect(await answer).toBe(true);
    expect(useConfirmStore.getState().request).toBeNull();
  });
});
