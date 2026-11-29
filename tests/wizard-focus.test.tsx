// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import FileMenu from '../src/app/layout/FileMenu';
import { focusWhenReady } from '../src/features/wizard/focusWhenReady';

afterEach(cleanup);

function prepare() {
  render(
    <>
      <FileMenu onLoad={vi.fn()} onSave={vi.fn()} onReset={vi.fn()} saveBusy={false} />
      <main />
    </>,
  );
  const main = document.querySelector('main')!;
  const focus = () => {
    const heading = main.querySelector('h1');
    if (!heading) return false;
    heading.tabIndex = -1;
    heading.focus();
    return true;
  };
  const stop = focusWhenReady(main, focus);
  const load = async () => {
    await act(async () => {
      main.innerHTML = '<h1>Lazy editor</h1>';
    });
  };
  return { stop, load, main };
}

it('focuses the delayed screen heading when the user has not interacted', async () => {
  const { load, stop, main } = prepare();
  await load();
  expect(document.activeElement).toBe(main.querySelector('h1'));
  stop();
});

it('keeps an opened file menu and its reset action when the editor arrives late', async () => {
  const { load, stop } = prepare();
  const trigger = screen.getByRole('button', { name: 'Datei' });
  fireEvent.pointerDown(trigger);
  trigger.focus();
  fireEvent.click(trigger);
  await load();
  expect(trigger.getAttribute('aria-expanded')).toBe('true');
  expect(screen.getByRole('button', { name: 'Zurücksetzen' })).toBeTruthy();
  stop();
});

it('keeps Escape focus on the file trigger when the editor arrives late', async () => {
  const { load, stop } = prepare();
  const trigger = screen.getByRole('button', { name: 'Datei' });
  fireEvent.keyDown(trigger, { key: 'Enter' });
  fireEvent.click(trigger);
  screen.getByRole('button', { name: 'Laden' }).focus();
  fireEvent.keyDown(document, { key: 'Escape' });
  await load();
  expect(document.activeElement).toBe(trigger);
  stop();
});

it('does not steal focus moved by assistive navigation while waiting', async () => {
  const { load, stop } = prepare();
  const trigger = screen.getByRole('button', { name: 'Datei' });
  trigger.focus();
  await load();
  expect(document.activeElement).toBe(trigger);
  stop();
});
