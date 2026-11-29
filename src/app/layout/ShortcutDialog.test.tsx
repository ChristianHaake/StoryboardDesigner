// @vitest-environment jsdom
import { useRef, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import ShortcutDialog from './ShortcutDialog';

function Harness() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button ref={trigger} type="button" onClick={() => setOpen(true)}>
        Show shortcuts
      </button>
      <ShortcutDialog
        open={open}
        onClose={() => {
          setOpen(false);
          trigger.current?.focus();
        }}
      />
    </>
  );
}

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open');
  };
});
afterEach(cleanup);

describe('ShortcutDialog', () => {
  it('shows shortcuts and returns focus after closing', () => {
    render(<Harness />);
    const trigger = screen.getByRole('button', { name: 'Show shortcuts' });
    fireEvent.click(trigger);
    const dialog = screen.getByRole('dialog', { name: 'Tastaturkürzel' });
    expect(dialog.hasAttribute('open')).toBe(true);
    expect(dialog.textContent).toContain('Ctrl/Cmd + Z');
    fireEvent.click(screen.getByRole('button', { name: 'Schließen' }));
    expect(dialog.hasAttribute('open')).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });

  it('closes on Escape through the native cancel event', () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole('button', { name: 'Show shortcuts' }));
    const dialog = screen.getByRole('dialog', { name: 'Tastaturkürzel' });
    fireEvent(dialog, new Event('cancel', { cancelable: true }));
    expect(dialog.hasAttribute('open')).toBe(false);
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Show shortcuts' }));
  });
});
