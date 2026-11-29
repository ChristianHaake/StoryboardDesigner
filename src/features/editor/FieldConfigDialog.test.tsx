// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import FieldConfigDialog from './FieldConfigDialog';
import { useStoryboardStore } from '../../shared/store/useStoryboardStore';
import { FORMAT_SPECS } from '../../domain/formatConfig';

beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open');
  };
  useStoryboardStore.getState().resetProject();
  useStoryboardStore.setState({ fieldDefinitions: [] });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('focuses and associates the actual blocking field while preserving entries', async () => {
  render(<FieldConfigDialog open onClose={() => {}} />);
  const name = screen.getByLabelText('Bezeichnung des neuen Feldes');
  await waitFor(() => expect(document.activeElement).toBe(name));
  const add = screen.getByRole('button', { name: 'Hinzufügen' });
  add.focus();
  fireEvent.click(add);
  expect(document.activeElement).toBe(name);
  expect(name.getAttribute('aria-invalid')).toBe('true');
  fireEvent.change(name, { target: { value: 'My selection' } });
  fireEvent.change(screen.getByLabelText('Feldtyp'), { target: { value: 'select' } });
  const options = screen.getByLabelText('Auswahloptionen, eine pro Zeile');
  add.focus();
  fireEvent.click(add);
  expect(document.activeElement).toBe(options);
  expect(options.getAttribute('aria-invalid')).toBe('true');
  expect(document.getElementById(options.getAttribute('aria-describedby')!)).toBeTruthy();
  expect(name.getAttribute('aria-invalid')).toBeNull();
  expect((name as HTMLInputElement).value).toBe('My selection');
  fireEvent.change(options, { target: { value: 'One\nTwo' } });
  fireEvent.click(add);
  expect(useStoryboardStore.getState().fieldDefinitions?.[0].options).toEqual(['One', 'Two']);
});

it('keeps hidden presets out of the add-field limit', () => {
  const presets = Object.entries(FORMAT_SPECS)
    .filter(([type]) => type !== 'podcast')
    .flatMap(([, spec]) => spec.presets)
    .slice(0, 20)
    .map((preset) => ({ key: preset.key, label: preset.key }));
  expect(presets).toHaveLength(20);
  useStoryboardStore.setState((state) => ({
    metaData: { ...state.metaData, productType: 'podcast' },
    fieldDefinitions: presets,
  }));
  render(<FieldConfigDialog open onClose={() => {}} />);
  expect((screen.getByRole('button', { name: 'Hinzufügen' }) as HTMLButtonElement).disabled).toBe(
    false,
  );
});

it('reports existing select errors on the options and does not partially rename the field', () => {
  useStoryboardStore.setState({
    fieldDefinitions: [{ key: 'custom:test', label: 'Existing', type: 'select', options: ['One'] }],
  });
  render(<FieldConfigDialog open onClose={() => {}} />);
  const name = document.getElementById('field-custom:test') as HTMLInputElement;
  const options = document.getElementById('options-custom:test') as HTMLTextAreaElement;
  fireEvent.change(name, { target: { value: 'Changed' } });
  fireEvent.change(options, { target: { value: '' } });
  fireEvent.click(screen.getByRole('button', { name: 'Speichern' }));
  expect(document.activeElement).toBe(options);
  expect(options.getAttribute('aria-invalid')).toBe('true');
  expect(
    document.getElementById(options.getAttribute('aria-describedby')!)?.textContent,
  ).toBeTruthy();
  expect(useStoryboardStore.getState().fieldDefinitions?.[0].label).toBe('Existing');
  expect(name.value).toBe('Changed');
});
