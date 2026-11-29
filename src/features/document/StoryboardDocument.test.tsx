import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import type { StoryboardProject } from '../../domain/types';
import '../../shared/i18n';
import StoryboardDocument from './StoryboardDocument';

const project: StoryboardProject = {
  version: '1.6',
  metaData: {
    id: 'project',
    projectName: 'Die Reise',
    topic: 'Wasser',
    subject: 'Naturwissenschaft',
    groupMembers: ['Ada'],
    productType: 'shortFilm',
    complexity: 'simple',
    date: '2026-11-26',
  },
  prePlanning: { logline: 'Ein Tropfen reist', objective: '', roles: '', resources: '' },
  fieldDefinitions: [
    { key: 'extra', label: 'Eigene Angabe' },
    { key: 'preset:shortFilm:shot-size', label: 'Einstellungsgröße' },
  ],
  scenes: [
    {
      id: 'scene',
      orderIndex: 0,
      imageFileName: 'images/scene.png',
      title: 'Anfang',
      action: 'Der Tropfen fällt',
      text: 'Hallo',
      audio: { soundEffects: 'Geräusch' },
      location: '',
      materials: [],
      altText: 'Blauer Tropfen',
      customFields: { extra: 'Wert', 'preset:shortFilm:shot-size': 'Totale' },
      comments: [{ id: 'comment', text: 'Bild prüfen', done: false, createdAt: '' }],
    },
  ],
};

describe('StoryboardDocument', () => {
  it('renders the project and only fields visible at the selected detail level', () => {
    const html = renderToStaticMarkup(
      <StoryboardDocument project={project} imageUrls={{ scene: 'blob:scene' }} />,
    );
    expect(html).toContain('Die Reise');
    expect(html).toContain('Ein Tropfen reist');
    expect(html).toContain('Blauer Tropfen');
    expect(html).toContain('Der Tropfen fällt');
    expect(html).toContain('Eigene Angabe');
    expect(html).not.toContain('Geräusch');
    expect(html).not.toContain('Totale');
    expect(html).not.toContain('Bild prüfen');
  });

  it('includes scene comments only for feedback output', () => {
    const html = renderToStaticMarkup(
      <StoryboardDocument project={project} imageUrls={{}} includeComments />,
    );
    expect(html).toContain('Bild prüfen');
  });

  it('keeps an invalid imported date readable', () => {
    const invalidDateProject = {
      ...project,
      metaData: { ...project.metaData, date: '2026-99-99' },
    };
    const html = renderToStaticMarkup(
      <StoryboardDocument project={invalidDateProject} imageUrls={{}} />,
    );
    expect(html).toContain('2026-99-99');
  });
});
