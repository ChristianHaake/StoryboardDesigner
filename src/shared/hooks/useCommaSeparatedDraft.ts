import { useState } from 'react';

/** Keep punctuation while typing, but persist every edit before focus leaves the field. */
export function useCommaSeparatedDraft(values: string[], commit: (values: string[]) => void) {
  const [draft, setDraft] = useState(() => values.join(', '));
  const [observedValues, setObservedValues] = useState(values);

  // Undo, import and external changes replace the draft; our own commits retain it.
  if (values !== observedValues) {
    setObservedValues(values);
    setDraft(values.join(', '));
  }

  function change(value: string) {
    const next = value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    setDraft(value);
    if (next.length === values.length && next.every((item, index) => item === values[index]))
      return;
    setObservedValues(next);
    commit(next);
  }

  return { draft, change, normalize: () => setDraft(values.join(', ')) };
}
