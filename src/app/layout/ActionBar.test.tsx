// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ActionBar from './ActionBar';
import { useStoryboardStore } from '../../shared/store/useStoryboardStore';

vi.mock('../../features/document/useDocumentActions', () => ({
  useDocumentActions: () => ({
    saveBusy: false,
    pdfBusy: false,
    saveProject: vi.fn(),
    exportPdf: vi.fn(),
    print: vi.fn(),
  }),
}));

beforeEach(() => {
  useStoryboardStore.setState({ activeStep: 'editor', scenes: [{} as never], canUndo: true });
});

afterEach(() => {
  cleanup();
  useStoryboardStore.setState({ activeStep: 'start', scenes: [], canUndo: false, canRedo: false });
});

describe('ActionBar', () => {
  it('groups mobile export actions and returns focus after Escape', () => {
    const { container } = render(
      <MemoryRouter>
        <ActionBar />
      </MemoryRouter>,
    );

    const exportTrigger = screen.getByRole('button', { name: 'Export' });
    const mobileActions = container.querySelector('.project-action-bar__export-mobile');
    expect(mobileActions).not.toBeNull();
    expect(
      within(mobileActions as HTMLElement).queryByRole('button', { name: 'Drucken' }),
    ).toBeNull();
    fireEvent.click(exportTrigger);
    expect(
      within(mobileActions as HTMLElement).getByRole('button', { name: 'Drucken' }),
    ).toBeTruthy();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(
      within(mobileActions as HTMLElement).queryByRole('button', { name: 'Drucken' }),
    ).toBeNull();
    expect(document.activeElement).toBe(exportTrigger);
  });

  it('keeps PDF and print actions out of the export step action bar', () => {
    useStoryboardStore.setState({ activeStep: 'export' });
    render(
      <MemoryRouter>
        <ActionBar />
      </MemoryRouter>,
    );
    expect(screen.queryByRole('button', { name: 'Drucken' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'PDF' })).toBeNull();
  });
});
