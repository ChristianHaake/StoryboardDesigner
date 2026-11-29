// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { captureExportPosition } from './exportPosition';
let y = 140;
let frame: FrameRequestCallback;
let trigger: HTMLButtonElement;
beforeEach(() => {
  y = 140;
  vi.spyOn(window, 'scrollY', 'get').mockImplementation(() => y);
  vi.spyOn(window, 'scrollTo').mockImplementation((options) => {
    y = (options as ScrollToOptions).top ?? y;
  });
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frame = callback;
    return 1;
  });
  trigger = document.createElement('button');
  document.body.append(trigger);
  trigger.focus();
});
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
it('corrects busy-layout anchoring and WebKit focus scrolling without relaxing exact position', async () => {
  const restore = captureExportPosition();
  trigger.blur();
  y = 192;
  const focus = trigger.focus.bind(trigger);
  vi.spyOn(trigger, 'focus').mockImplementation(() => {
    focus();
    y = 192;
  });
  const pending = restore(() => {});
  expect(y).toBe(140);
  y = 192;
  frame(0);
  await pending;
  expect(y).toBe(140);
  expect(document.activeElement).toBe(trigger);
});
it('preserves the new position when the user scrolls during export', async () => {
  const restore = captureExportPosition();
  trigger.blur();
  window.dispatchEvent(new WheelEvent('wheel'));
  y = 420;
  const pending = restore(() => {});
  frame(0);
  await pending;
  expect(y).toBe(420);
});
it('does not move focus or scroll when the user chooses a different control', async () => {
  const restore = captureExportPosition();
  const other = document.createElement('input');
  document.body.append(other);
  other.focus();
  y = 420;
  await restore(() => {});
  expect(y).toBe(420);
  expect(document.activeElement).toBe(other);
});
it('does not overwrite input between restoring focus and the next layout', async () => {
  const restore = captureExportPosition();
  trigger.blur();
  const pending = restore(() => {});
  window.dispatchEvent(new WheelEvent('wheel'));
  y = 500;
  frame(0);
  await pending;
  expect(y).toBe(500);
});
