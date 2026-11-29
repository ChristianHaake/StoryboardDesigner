// @vitest-environment jsdom
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { useStoryboardStore } from '../../shared/store/useStoryboardStore';
import WizardUrlSync from './WizardUrlSync';

function LocationProbe() {
  const { pathname } = useLocation();
  return <output data-testid="path">{pathname}</output>;
}
function mount(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <WizardUrlSync />
      <LocationProbe />
    </MemoryRouter>,
  );
}
beforeEach(() => {
  useStoryboardStore.getState().clearProject();
  useStoryboardStore.setState({ isReady: false, touched: false, activeStep: 'start' });
});
afterEach(cleanup);

it('keeps user navigation made before the initial autosave check completes', async () => {
  mount('/');
  act(() => {
    const state = useStoryboardStore.getState();
    state.setFormatType('shortFilm');
    state.setWizardStep('setup');
    state.updateMetaData({ projectName: 'Entered before restore completes' });
    state.setWizardStep('editor');
  });
  expect(useStoryboardStore.getState().activeStep).toBe('editor');
  // Complete the initial read only after the user has already reached the editor.
  await act(async () => {
    useStoryboardStore.setState({ isReady: true });
  });
  expect(useStoryboardStore.getState().activeStep).toBe('editor');
  expect(screen.getByTestId('path').textContent).toBe('/editor');
});

it('still honors the requested URL after an untouched autosave restore', async () => {
  mount('/review');
  await act(async () => {
    useStoryboardStore.setState((state) => ({
      metaData: { ...state.metaData, projectName: 'Restored project', productType: 'shortFilm' },
      hasContent: true,
      touched: false,
      activeStep: 'editor',
      isReady: true,
    }));
  });
  expect(useStoryboardStore.getState().activeStep).toBe('review');
  expect(screen.getByTestId('path').textContent).toBe('/review');
});
