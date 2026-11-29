import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createEmptyScene } from '../shared/store/slices/sceneSlice';
import { createInitialMetaData, initialPrePlanning } from '../shared/store/slices/projectSlice';
import {
  recordChange,
  redo,
  resetHistory,
  setHistoryHooks,
  undo,
  type ContentSnapshot,
} from './history';

function project(title: string, scenes = 1): ContentSnapshot {
  return {
    metaData: { ...createInitialMetaData(), projectName: title },
    prePlanning: initialPrePlanning,
    scenes: Array.from({ length: scenes }, (_, index) => createEmptyScene(index)),
    images: {},
  };
}

let current: ContentSnapshot;
let flags: [boolean, boolean];

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-01-01T12:00:00Z'));
  resetHistory();
  current = project('');
  flags = [false, false];
  setHistoryHooks({
    getCurrent: () => current,
    restore: (value) => {
      const previous = current;
      current = value;
      recordChange(previous, value); // Store subscription also runs during restore.
    },
    onFlags: (undoAvailable, redoAvailable) => {
      flags = [undoAvailable, redoAvailable];
    },
  });
});

afterEach(() => vi.useRealTimers());

describe('project history', () => {
  it('coalesces fast text edits and restores the entire sequence with one undo', () => {
    const first = project('A');
    recordChange(current, first);
    current = first;
    vi.advanceTimersByTime(100);
    const second = project('AB');
    recordChange(current, second);
    current = second;
    expect(flags).toEqual([true, false]);

    undo();
    expect(current.metaData.projectName).toBe('');
    expect(flags).toEqual([false, true]);
    redo();
    expect(current.metaData.projectName).toBe('AB');
    expect(flags).toEqual([true, false]);
  });

  it('keeps structural edits separate and drops redo after a new change', () => {
    const added = project('', 2);
    recordChange(current, added);
    current = added;
    const renamed = project('Scene two', 2);
    recordChange(current, renamed);
    current = renamed;
    undo();
    expect(current.scenes).toHaveLength(2);
    expect(current.metaData.projectName).toBe('');
    expect(flags).toEqual([true, true]);

    const replacement = project('Different', 2);
    recordChange(current, replacement);
    current = replacement;
    expect(flags).toEqual([true, false]);
    redo();
    expect(current.metaData.projectName).toBe('Different');
    resetHistory();
    expect(flags).toEqual([false, false]);
  });
});

it('keeps a medium switch separate from the preceding typing sequence', () => {
  current = {
    ...current,
    metaData: { ...current.metaData, productType: 'custom', customMedium: 'video' },
  };
  const typed = { ...current, metaData: { ...current.metaData, projectName: 'Garden' } };
  recordChange(current, typed);
  current = typed;
  vi.advanceTimersByTime(100);
  const changed = { ...current, metaData: { ...current.metaData, customMedium: 'audio' as const } };
  recordChange(current, changed);
  current = changed;
  undo();
  expect(current.metaData.projectName).toBe('Garden');
  expect(current.metaData.customMedium).toBe('video');
  redo();
  expect(current.metaData.customMedium).toBe('audio');
});
