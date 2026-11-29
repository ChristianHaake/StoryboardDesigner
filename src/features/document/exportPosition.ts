/** Keep export-induced layout/focus changes from moving the user's viewport. */
export function captureExportPosition() {
  const trigger = document.activeElement;
  const original = { x: window.scrollX, y: window.scrollY };
  let interactions = 0;
  const markInteraction = () => {
    interactions++;
  };
  const events = ['wheel', 'touchmove', 'pointerdown', 'keydown'] as const;
  for (const event of events)
    window.addEventListener(event, markInteraction, { capture: true, passive: true });

  return async function restore(enable: () => void) {
    // Real user input during an asynchronous export takes precedence. Capture its
    // latest position before re-enabling/focusing the trigger, never reset it.
    const position = interactions ? { x: window.scrollX, y: window.scrollY } : original;
    const revision = interactions;
    const canRestore = () =>
      interactions === revision &&
      (document.activeElement === document.body || document.activeElement === trigger);
    try {
      enable();
      if (canRestore()) {
        if (trigger instanceof HTMLElement && trigger.isConnected)
          trigger.focus({ preventScroll: true });
        window.scrollTo({ left: position.x, top: position.y, behavior: 'instant' });
        // Some WebKit ports apply focus scrolling/scroll anchoring at the next
        // layout. Correct that frame too, unless the user intervened meanwhile.
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
        if (canRestore())
          window.scrollTo({ left: position.x, top: position.y, behavior: 'instant' });
      }
    } finally {
      for (const event of events) window.removeEventListener(event, markInteraction, true);
    }
  };
}
