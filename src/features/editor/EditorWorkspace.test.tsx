// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { selectProject, useStoryboardStore } from '../../shared/store/useStoryboardStore';
import { createEmptyScene } from '../../shared/store/slices/sceneSlice';
import EditorWorkspace from './EditorWorkspace';

let widthMatches = true;
let onMediaChange: (() => void) | undefined;

beforeEach(() => {
  widthMatches = true;
  window.localStorage.clear();
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({
      get matches() {
        return widthMatches;
      },
      addEventListener: (_: string, listener: () => void) => {
        onMediaChange = listener;
      },
      removeEventListener: vi.fn(),
    })),
  );
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  useStoryboardStore.setState((state) => ({
    metaData: {
      ...state.metaData,
      projectName: 'Preview project',
      productType: 'podcast',
      complexity: 'simple',
    },
    scenes: [{ ...createEmptyScene(0), title: 'Opening', action: 'Original idea' }],
    imageUrls: {},
    fieldDefinitions: [],
  }));
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function Workspace() {
  const scene = useStoryboardStore((state) => state.scenes[0]);
  return (
    <EditorWorkspace>
      <label>
        Draft idea
        <input
          value={scene.action}
          onChange={(event) => {
            useStoryboardStore.setState({ scenes: [{ ...scene, action: event.target.value }] });
          }}
        />
      </label>
    </EditorWorkspace>
  );
}

describe('EditorWorkspace', () => {
  it('keeps edits and focus across preview switches and shares the current project state', () => {
    render(<Workspace />);
    const field = screen.getByRole('textbox', { name: 'Draft idea' });
    fireEvent.change(field, { target: { value: 'Updated idea' } });
    const preview = screen.getByRole('button', { name: 'Vorschau' });
    preview.focus();
    fireEvent.click(preview);
    expect(document.activeElement).toBe(preview);
    expect(preview.getAttribute('aria-pressed')).toBe('true');
    expect(screen.queryByRole('textbox', { name: 'Draft idea' })).toBeNull();
    expect(screen.getByText('Updated idea')).toBeTruthy();
    expect(document.getElementById('storyboard-document')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Bearbeiten' }));
    expect(screen.getByRole('textbox', { name: 'Draft idea' })).toBe(field);
    expect((field as HTMLInputElement).value).toBe('Updated idea');
    expect(selectProject(useStoryboardStore.getState())).not.toHaveProperty('view');
  });

  it('updates the live split preview and falls back to editing at narrow widths', () => {
    render(<Workspace />);
    const split = screen.getByRole('button', { name: 'Nebeneinander' });
    split.focus();
    fireEvent.click(split);
    fireEvent.change(screen.getByRole('textbox', { name: 'Draft idea' }), {
      target: { value: 'Live edit' },
    });
    expect(screen.getByText('Live edit')).toBeTruthy();
    expect(window.localStorage.getItem('storyboard-creator:editor-split')).toBe('true');
    act(() => {
      widthMatches = false;
      onMediaChange?.();
    });
    expect(screen.queryByRole('button', { name: 'Nebeneinander' })).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Bearbeiten' }));
    expect(screen.getByRole('textbox', { name: 'Draft idea' })).toBeTruthy();
    expect(screen.queryByRole('region', { name: 'Vorschau' })).toBeNull();
    act(() => {
      widthMatches = true;
      onMediaChange?.();
    });
    expect(screen.getByRole('region', { name: 'Vorschau' })).toBeTruthy();
  });

  it('remains usable when preference storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    render(<Workspace />);
    fireEvent.click(screen.getByRole('button', { name: 'Nebeneinander' }));
    expect(screen.getByRole('region', { name: 'Vorschau' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Bearbeiten' }));
    expect(screen.getByRole('textbox', { name: 'Draft idea' })).toBeTruthy();
  });
});
