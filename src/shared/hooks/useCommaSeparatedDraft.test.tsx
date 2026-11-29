// @vitest-environment jsdom
import { useState } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { useCommaSeparatedDraft } from './useCommaSeparatedDraft';

afterEach(cleanup);

function Harness() {
  const [values, setValues] = useState(['Original']);
  const field = useCommaSeparatedDraft(values, setValues);
  return (
    <>
      <input
        aria-label="Members"
        value={field.draft}
        onChange={(event) => field.change(event.target.value)}
        onBlur={field.normalize}
      />
      <output>{JSON.stringify(values)}</output>
      <button onClick={() => setValues(['Original'])}>Restore</button>
    </>
  );
}

it('commits while focused, retains separators and accepts external restoration', () => {
  render(<Harness />);
  const input = screen.getByRole('textbox') as HTMLInputElement;
  input.focus();
  fireEvent.change(input, { target: { value: 'Anna, ' } });
  expect(input.value).toBe('Anna, ');
  expect(screen.getByRole('status').textContent).toBe('["Anna"]');
  fireEvent.change(input, { target: { value: 'Anna, Ben' } });
  expect(screen.getByRole('status').textContent).toBe('["Anna","Ben"]');
  fireEvent.click(screen.getByRole('button', { name: 'Restore' }));
  expect(input.value).toBe('Original');
});
