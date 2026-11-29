import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useStoryboardStore } from './useStoryboardStore';
import { createEmptyScene } from './slices/sceneSlice';
import { MAX_COMMENTS_PER_SCENE } from '../../domain/projectCodec';

const image = new Blob(['image'], { type: 'image/png' });

beforeEach(() => {
  useStoryboardStore.setState(useStoryboardStore.getInitialState(), true);
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:created');
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);
});

afterEach(() => vi.restoreAllMocks());

describe('store workflows', () => {
  it('does not restore a deleted scene twice after a history restore', () => {
    const scene = createEmptyScene(0);
    useStoryboardStore.setState({ scenes: [scene] });
    const snapshot = useStoryboardStore.getState();
    snapshot.deleteScene(scene.id);
    expect(useStoryboardStore.getState().lastDeleted?.scene.id).toBe(scene.id);
    useStoryboardStore.getState().restoreContent(snapshot);
    expect(useStoryboardStore.getState().lastDeleted).toBeNull();
    useStoryboardStore.getState().undoDelete();
    expect(useStoryboardStore.getState().scenes.map((item) => item.id)).toEqual([scene.id]);

    // A stale caller must also be safe even when its delete token survived.
    useStoryboardStore.setState({ lastDeleted: { scene, index: 0, image } });
    useStoryboardStore.getState().undoDelete();
    expect(useStoryboardStore.getState().scenes.map((item) => item.id)).toEqual([scene.id]);
    expect(useStoryboardStore.getState().lastDeleted).toBeNull();
    expect(URL.createObjectURL).not.toHaveBeenCalled();
  });

  it('loads ordered scenes with images, then restores a snapshot and releases obsolete URLs', () => {
    const first = { ...createEmptyScene(1), id: 'first' };
    const second = { ...createEmptyScene(0), id: 'second' };
    const state = useStoryboardStore.getState();
    state.loadProject(
      {
        version: '1.0',
        metaData: state.metaData,
        prePlanning: state.prePlanning,
        scenes: [first, second],
      },
      { first: image },
      true,
    );
    expect(
      useStoryboardStore.getState().scenes.map(({ id, orderIndex }) => [id, orderIndex]),
    ).toEqual([
      ['second', 0],
      ['first', 1],
    ]);
    expect(useStoryboardStore.getState().touched).toBe(true);
    expect(useStoryboardStore.getState().imageUrls.first).toBe('blob:created');

    useStoryboardStore.getState().restoreContent({
      metaData: state.metaData,
      prePlanning: state.prePlanning,
      scenes: [second],
      images: {},
    });
    expect(useStoryboardStore.getState().images).toEqual({});
    expect(useStoryboardStore.getState().imageUrls).toEqual({});
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:created');
  });

  it('keeps scene comments bounded and supports resolve and removal', () => {
    const scene = { ...createEmptyScene(0), id: 'scene-1' };
    useStoryboardStore.setState({ scenes: [scene] });
    useStoryboardStore.getState().addComment(scene.id, '  Bitte kürzen  ');
    let comments = useStoryboardStore.getState().scenes[0]!.comments!;
    expect(comments[0]?.text).toBe('Bitte kürzen');
    useStoryboardStore.getState().toggleCommentDone(scene.id, comments[0]!.id);
    expect(useStoryboardStore.getState().scenes[0]!.comments?.[0]?.done).toBe(true);
    useStoryboardStore.getState().deleteComment(scene.id, comments[0]!.id);
    expect(useStoryboardStore.getState().scenes[0]!.comments).toBeUndefined();

    for (let index = 0; index < MAX_COMMENTS_PER_SCENE + 1; index++) {
      useStoryboardStore.getState().addComment(scene.id, `Comment ${index}`);
    }
    comments = useStoryboardStore.getState().scenes[0]!.comments!;
    expect(comments).toHaveLength(MAX_COMMENTS_PER_SCENE);
  });

  it('validates select options and saves normalized replacements', () => {
    const state = useStoryboardStore.getState();
    expect(state.addCustomField('Kamera', 'select', [])).toMatch(/option/i);
    expect(useStoryboardStore.getState().fieldDefinitions).toEqual(state.fieldDefinitions);
    expect(state.addCustomField('Kamera', 'select', ['Nah', 'Weit'])).toBeNull();
    const field = useStoryboardStore.getState().fieldDefinitions!.at(-1)!;
    expect(useStoryboardStore.getState().updateCustomFieldOptions(field.key, [])).toMatch(
      /option/i,
    );
    expect(useStoryboardStore.getState().updateCustomFieldOptions('missing', ['A'])).toBeTruthy();
    expect(
      useStoryboardStore.getState().updateCustomFieldOptions(field.key, [' Nah ', 'Weit']),
    ).toBeNull();
    expect(useStoryboardStore.getState().fieldDefinitions!.at(-1)?.options).toEqual([
      'Nah',
      'Weit',
    ]);
  });

  it('tracks UI navigation, collapse, messages, and clears them for a new project', () => {
    const scene = { ...createEmptyScene(0), id: 'scene-1' };
    useStoryboardStore.setState({ scenes: [scene], imageUrls: { [scene.id]: 'blob:old' } });
    const state = useStoryboardStore.getState();
    state.setWizardStep('review', true);
    state.toggleSceneCollapse(scene.id);
    state.toggleFeedbackMode();
    state.setSaveStatus('saved');
    state.setErrorMessage('Fehler');
    state.setSuccessMessage('Gespeichert');
    state.setHistoryFlags(true, false);
    expect(useStoryboardStore.getState()).toMatchObject({
      activeStep: 'review',
      stepNavigation: 'replace',
      collapsedScenes: { [scene.id]: true },
      feedbackMode: true,
      saveStatus: 'saved',
      errorMessage: 'Fehler',
      successMessage: 'Gespeichert',
      canUndo: true,
    });
    state.clearErrorMessage();
    state.clearSuccessMessage();
    state.collapseAllScenes(false);
    expect(useStoryboardStore.getState().collapsedScenes).toEqual({});
    state.resetProject();
    expect(useStoryboardStore.getState()).toMatchObject({
      scenes: [],
      imageUrls: {},
      activeStep: 'start',
      touched: false,
      hasContent: false,
      canUndo: false,
      errorMessage: null,
      successMessage: null,
    });
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:old');
  });

  it('duplicates an image independently and restores a deleted scene with its image', () => {
    const scene = { ...createEmptyScene(0), id: 'scene-1' };
    useStoryboardStore.setState({ scenes: [scene] });
    const state = useStoryboardStore.getState();
    state.setSceneImage(scene.id, image);
    state.duplicateScene(scene.id);
    const duplicate = useStoryboardStore.getState().scenes[1]!;
    expect(duplicate.id).not.toBe(scene.id);
    expect(useStoryboardStore.getState().images[duplicate.id]).toBe(image);
    state.deleteScene(scene.id);
    expect(useStoryboardStore.getState().images[scene.id]).toBeUndefined();
    state.undoDelete();
    expect(useStoryboardStore.getState().images[scene.id]).toBe(image);
    expect(useStoryboardStore.getState().scenes.map(({ orderIndex }) => orderIndex)).toEqual([
      0, 1,
    ]);
  });
});

it('preserves fields, images and content when changing a custom medium', () => {
  const store = useStoryboardStore;
  store.getState().setFormatType('custom');
  store.getState().updateMetaData({ customMedium: 'video' });
  const scene = {
    ...createEmptyScene(0),
    id: 'medium-scene',
    action: 'A plant grows',
    customFields: { 'preset:custom:camera-movement': 'Pan' },
  };
  store.setState({ scenes: [scene], images: { 'medium-scene': image } });
  store.getState().updateMetaData({ customMedium: 'image' });
  expect(
    store.getState().fieldDefinitions?.some((field) => field.key === 'preset:fotostory:framing'),
  ).toBe(true);
  store.getState().updateMetaData({ customMedium: 'audio' });
  expect(store.getState().scenes[0]).toEqual(scene);
  expect(store.getState().images['medium-scene']).toBe(image);
  store.getState().updateMetaData({ customMedium: 'video' });
  expect(store.getState().scenes[0]?.customFields?.['preset:custom:camera-movement']).toBe('Pan');
});
