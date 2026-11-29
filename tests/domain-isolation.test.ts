import { expect, it, vi } from 'vitest';

vi.mock('i18next', () => {
  throw new Error('Domain must not import i18next');
});
vi.mock('react', () => {
  throw new Error('Domain must not import React');
});
vi.mock('zustand', () => {
  throw new Error('Domain must not import Zustand');
});

import { buildStarterProject, STARTER_FORMATS } from '../src/domain/templates';
import { decodeProject } from '../src/domain/projectCodec';
import { getFormatPreset } from '../src/domain/customFields';
import { getSceneStatus } from '../src/domain/sceneStatus';
import {
  recordChange,
  resetHistory,
  setHistoryHooks,
  undo,
  type ContentSnapshot,
} from '../src/domain/history';

it('creates, validates and restores projects with only an injected text function', () => {
  expect(typeof window).toBe('undefined');
  for (const format of STARTER_FORMATS) {
    const project = buildStarterProject(format, (key) => key);
    expect(decodeProject(project).scenes).toHaveLength(3);
    expect(getFormatPreset(format, (key) => key)).toEqual(project.fieldDefinitions ?? []);
    expect(getSceneStatus(project.scenes[0], false, project.metaData)).toBeTruthy();
  }
  const project = buildStarterProject('podcast', (key) => key);
  const original = { ...project, images: {} };
  let current: ContentSnapshot = { ...original, scenes: [] };
  resetHistory();
  setHistoryHooks({
    getCurrent: () => current,
    restore: (value) => {
      current = value;
    },
    onFlags: () => {},
  });
  recordChange(original, current);
  undo();
  expect(current.scenes).toEqual(original.scenes);
  resetHistory();
});
