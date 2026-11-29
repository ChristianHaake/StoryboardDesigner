/** Navigation focus must not override interaction while a lazy screen loads. */
export function focusWhenReady(container: HTMLElement, focus: () => boolean): () => void {
  if (focus()) return () => {};
  const events = ['pointerdown', 'keydown', 'focusin'] as const;
  const stop = () => {
    observer.disconnect();
    for (const event of events) document.removeEventListener(event, stop, true);
  };
  const observer = new MutationObserver(() => {
    if (focus()) stop();
  });
  observer.observe(container, { childList: true, subtree: true });
  // Capture avoids treating the navigation event whose handler installed this
  // listener as a new interaction; its capture phase has already completed.
  for (const event of events) document.addEventListener(event, stop, true);
  return stop;
}
