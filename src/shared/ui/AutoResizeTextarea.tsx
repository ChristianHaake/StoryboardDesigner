import { useLayoutEffect, useRef } from 'react';
import type { TextareaHTMLAttributes } from 'react';
import { inputClass } from './fieldStyles';

type Props = TextareaHTMLAttributes<HTMLTextAreaElement>;

function resize(el: HTMLTextAreaElement | null) {
  if (!el || !el.getClientRects().length) return;
  // Leer: natürliche Höhe (rows) statt scrollHeight — der ist beim Mount
  // unzuverlässig, solange das Stylesheet noch nicht angewendet ist.
  if (el.value === '') {
    el.style.height = '';
    return;
  }
  el.style.height = 'auto';
  el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`;
}

export default function AutoResizeTextarea({ className = '', onInput, ...props }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);

  // Deckt auch programmatische Wertänderungen ab (z. B. Autosave-Restore,
  // Projekt-Import), bei denen kein input-Event feuert.
  useLayoutEffect(() => {
    resize(ref.current);
  }, [props.value]);

  // Split view, viewport changes and appearance settings can wrap unchanged text.
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || typeof ResizeObserver === 'undefined') return;
    let previousWidth = -1;
    const observer = new ResizeObserver(() => {
      const width = element.clientWidth;
      if (width !== previousWidth) {
        previousWidth = width;
        resize(element);
      }
    });
    observer.observe(element);
    const appearance = new MutationObserver(() => resize(element));
    appearance.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-font', 'style'],
    });
    return () => {
      observer.disconnect();
      appearance.disconnect();
    };
  }, []);

  return (
    <textarea
      {...props}
      ref={ref}
      rows={1}
      onInput={(e) => {
        resize(e.currentTarget);
        onInput?.(e);
      }}
      className={`${inputClass} resize-none overflow-hidden leading-6 ${className}`}
    />
  );
}
