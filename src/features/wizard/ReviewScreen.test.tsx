// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useStoryboardStore } from '../../shared/store/useStoryboardStore';
import { createEmptyScene } from '../../shared/store/slices/sceneSlice';
import ReviewScreen from './ReviewScreen';

beforeEach(() => {
  const complete = {
    ...createEmptyScene(0),
    id: 'complete',
    title: 'Fertige Szene',
    action: 'Aktion',
    text: 'Text',
  };
  const incomplete = { ...createEmptyScene(1), id: 'incomplete', title: 'Offene Szene' };
  useStoryboardStore.setState((state) => ({
    scenes: [complete, incomplete],
    imageUrls: { complete: 'blob:test' },
    metaData: { ...state.metaData, productType: 'shortFilm', complexity: 'simple' },
    fieldDefinitions: [],
    activeStep: 'review',
    collapsedScenes: { incomplete: true },
  }));
});

afterEach(() => {
  cleanup();
  useStoryboardStore.setState({ scenes: [], imageUrls: {}, collapsedScenes: {} });
  vi.restoreAllMocks();
});

describe('ReviewScreen', () => {
  it('shows missing fields and filters to incomplete scenes', () => {
    render(<ReviewScreen />);
    expect(screen.getByText('Fertige Szene')).toBeTruthy();
    expect(screen.getByText('Offene Szene')).toBeTruthy();
    expect(screen.getByText(/Bild fehlt/)).toBeTruthy();
    const filter = screen.getByRole('button', { name: /Nur unvollständige Szenen/ });
    fireEvent.click(filter);
    expect(filter.getAttribute('aria-pressed')).toBe('true');
    expect(screen.queryByText('Fertige Szene')).toBeNull();
    expect(screen.getByText('Offene Szene')).toBeTruthy();
  });

  it('opens a collapsed scene in the editor when selected', () => {
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(() => 1);
    render(<ReviewScreen />);
    fireEvent.click(screen.getByRole('button', { name: 'Szene 2 bearbeiten' }));
    const state = useStoryboardStore.getState();
    expect(state.activeStep).toBe('editor');
    expect(state.collapsedScenes.incomplete).toBe(false);
  });
});
