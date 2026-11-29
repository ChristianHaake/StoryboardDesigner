import { describe, expect, it } from 'vitest';
import {
  areAllScenesComplete,
  getSceneMissingFields,
  getSceneStatus,
  hasNoEmptyScenes,
} from './sceneStatus';
import type { Scene } from './types';

function scene(overrides: Partial<Scene> = {}): Scene {
  return {
    id: 's1',
    orderIndex: 0,
    imageFileName: null,
    title: '',
    action: '',
    text: '',
    audio: { soundEffects: '' },
    location: '',
    materials: [],
    ...overrides,
  };
}

const film = { productType: 'shortFilm', complexity: 'simple' } as const;
const podcast = { productType: 'podcast', complexity: 'simple' } as const;

describe('getSceneStatus', () => {
  it('is empty without content and image', () => {
    expect(getSceneStatus(scene(), false, film)).toBe('empty');
  });

  it('needs image, action and text for complete in image formats', () => {
    expect(getSceneStatus(scene({ action: 'Auftritt' }), false, film)).toBe('partial');
    expect(getSceneStatus(scene(), true, film)).toBe('partial');
    expect(getSceneStatus(scene({ action: 'Auftritt' }), true, film)).toBe('partial');
    expect(getSceneStatus(scene({ action: 'Auftritt', text: 'Hallo' }), true, film)).toBe(
      'complete',
    );
  });

  it('does not require an image in audio formats', () => {
    expect(getSceneStatus(scene({ text: 'Hallo' }), false, podcast)).toBe('partial');
    expect(getSceneStatus(scene({ action: 'Interview', text: 'Hallo' }), false, podcast)).toBe(
      'complete',
    );
  });

  it('does not require optional text in stop motion', () => {
    expect(
      getSceneStatus(scene({ action: 'Figur bewegt sich' }), true, {
        ...film,
        productType: 'stopMotion',
      }),
    ).toBe('complete');
  });

  it('names missing core fields without hidden details', () => {
    expect(getSceneMissingFields(scene(), false, film)).toEqual(['image', 'action', 'text']);
    expect(getSceneMissingFields(scene({ action: 'x' }), true, film)).toEqual(['text']);
    expect(getSceneMissingFields(scene({ action: 'x' }), false, podcast)).toEqual(['text']);
  });

  it('ignores fields hidden at the current detail level', () => {
    expect(getSceneStatus(scene({ location: 'Park' }), false, film)).toBe('empty');
    expect(
      getSceneStatus(scene({ location: 'Park' }), false, { ...film, complexity: 'standard' }),
    ).toBe('partial');
  });

  it('counts visible custom field values', () => {
    const fieldDefinitions = [{ key: 'custom:a', label: 'A' }];
    expect(
      getSceneStatus(scene({ customFields: { 'custom:a': 'x' } }), false, {
        ...film,
        fieldDefinitions,
      }),
    ).toBe('partial');
  });
});

describe('hasNoEmptyScenes', () => {
  it('is false for no scenes and for any empty scene', () => {
    expect(hasNoEmptyScenes([], {}, film)).toBe(false);
    const filled = scene({ id: 'a', action: 'x' });
    const empty = scene({ id: 'b' });
    expect(hasNoEmptyScenes([filled, empty], {}, film)).toBe(false);
    expect(hasNoEmptyScenes([filled], {}, film)).toBe(true);
  });
});

describe('areAllScenesComplete', () => {
  it('does not treat partially filled scenes as ready to export', () => {
    expect(areAllScenesComplete([], {}, film)).toBe(false);
    expect(areAllScenesComplete([scene({ action: 'x' })], { s1: 'blob:image' }, film)).toBe(false);
    expect(
      areAllScenesComplete([scene({ action: 'x', text: 'y' })], { s1: 'blob:image' }, film),
    ).toBe(true);
  });
});

it('accepts roleplay and custom audio/stage scenes without an image', () => {
  const filled = scene({ action: 'Enter garden', text: 'Hello' });
  expect(
    getSceneMissingFields(filled, false, { productType: 'roleplay', complexity: 'advanced' }),
  ).toEqual([]);
  for (const customMedium of ['audio', 'stage'] as const) {
    expect(
      getSceneMissingFields(filled, false, {
        productType: 'custom',
        complexity: 'advanced',
        customMedium,
      }),
    ).toEqual([]);
  }
  for (const customMedium of ['video', 'image'] as const) {
    expect(
      getSceneMissingFields(filled, false, {
        productType: 'custom',
        complexity: 'simple',
        customMedium,
      }),
    ).toEqual(['image']);
  }
});
