// @vitest-environment jsdom
import { Profiler } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { DndContext } from '@dnd-kit/core';
import { SortableContext } from '@dnd-kit/sortable';
import { useStoryboardStore } from '../../shared/store/useStoryboardStore';
import { createEmptyScene } from '../../shared/store/slices/sceneSlice';
import SceneCard from './SceneCard';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('profiles fifty real sortable SceneCards: typing commits only the edited card', () => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  const scenes = Array.from({ length: 50 }, (_, index) => ({
    ...createEmptyScene(index),
    id: `profile-${index}`,
  }));
  useStoryboardStore.setState((state) => ({
    metaData: { ...state.metaData, productType: 'shortFilm', complexity: 'simple' },
    scenes,
    imageUrls: {},
    fieldDefinitions: [],
    collapsedScenes: {},
  }));
  const commits: Record<string, number> = {};
  const view = render(
    <DndContext>
      <SortableContext items={scenes.map((scene) => scene.id)}>
        {scenes.map((scene) => (
          <Profiler
            key={scene.id}
            id={scene.id}
            onRender={(id) => {
              commits[id] = (commits[id] ?? 0) + 1;
            }}
          >
            <SceneCard sceneId={scene.id} />
          </Profiler>
        ))}
      </SortableContext>
    </DndContext>,
  );
  expect(Object.keys(commits)).toHaveLength(50);
  for (const id of Object.keys(commits)) commits[id] = 0;
  const field = view.container.querySelector('#action-profile-25')!;
  expect(field).not.toBeNull();
  for (const value of ['A', 'Ab', 'Abc']) {
    fireEvent.change(field, { target: { value } });
  }
  expect(commits['profile-25']).toBe(3);
  expect(Object.entries(commits).filter(([, count]) => count > 0)).toEqual([['profile-25', 3]]);
  expect(useStoryboardStore.getState().scenes[25].action).toBe('Abc');
});
