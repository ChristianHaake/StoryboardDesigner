// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import FileMenu from './FileMenu';

afterEach(cleanup);

describe('FileMenu', () => {
  it('closes with Escape and returns focus to the trigger', () => {
    render(<FileMenu onLoad={vi.fn()} onSave={vi.fn()} onReset={vi.fn()} saveBusy={false} />);
    const trigger = screen.getByRole('button', { name: 'Datei' });
    fireEvent.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    screen.getByRole('button', { name: 'Laden' }).focus();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);
  });

  it('keeps save disabled while busy and closes after another action', () => {
    const onLoad = vi.fn();
    const onSave = vi.fn();
    render(<FileMenu onLoad={onLoad} onSave={onSave} onReset={vi.fn()} saveBusy />);
    const trigger = screen.getByRole('button', { name: 'Datei' });
    fireEvent.click(trigger);
    const save = screen.getByRole('button', { name: 'Speichern' });
    expect(save.hasAttribute('disabled')).toBe(true);
    expect(save.getAttribute('aria-busy')).toBe('true');
    fireEvent.click(save);
    expect(onSave).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Laden' }));
    expect(onLoad).toHaveBeenCalledOnce();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);
  });
});
