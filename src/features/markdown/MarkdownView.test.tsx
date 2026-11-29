// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { useStoryboardStore } from '../../shared/store/useStoryboardStore';
import MarkdownView from './MarkdownView';

beforeEach(() => useStoryboardStore.setState({ activeStep: 'export' }));
afterEach(cleanup);

describe('MarkdownView', () => {
  it('opens the authoritative German text from its explicit URL', () => {
    render(
      <MemoryRouter initialEntries={['/datenschutz?lang=de']}>
        <MarkdownView source="# Privacy Notice" contentLanguage="en" germanSource="# Datenschutz" />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole('heading', { name: 'Datenschutz' }).closest('[lang]')?.getAttribute('lang'),
    ).toBe('de');
    expect(screen.queryByRole('heading', { name: 'Privacy Notice' })).toBeNull();
  });
  it('links back to the current wizard step and marks the content language', () => {
    render(
      <MemoryRouter>
        <MarkdownView source={'## Abschnitt\n\nText'} contentLanguage="de" />
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: /Zurück/ }).getAttribute('href')).toBe('/export');
    expect(screen.getByRole('heading', { name: 'Abschnitt' }).id).toBe('section-1');
    expect(screen.getByText('Text').closest('[lang]')?.getAttribute('lang')).toBe('de');
    expect(screen.queryByRole('note')).toBeNull();
  });

  it('announces a language mismatch to readers', () => {
    render(
      <MemoryRouter>
        <MarkdownView source="English content" contentLanguage="en" />
      </MemoryRouter>,
    );
    expect(screen.getByRole('note')).not.toBeNull();
    expect(screen.getByText('English content').closest('[lang]')?.getAttribute('lang')).toBe('en');
  });

  it('keeps internal links in the app and opens external links safely', () => {
    render(
      <MemoryRouter>
        <MarkdownView
          source={
            '[Impressum](/impressum) und [Repository](https://github.com/ChristianHaake/StoryboardDesigner)'
          }
          contentLanguage="de"
        />
      </MemoryRouter>,
    );
    const internal = screen.getByRole('link', { name: 'Impressum' });
    const external = screen.getByRole('link', { name: 'Repository' });
    expect(internal.getAttribute('href')).toBe('/impressum');
    expect(internal.getAttribute('target')).toBeNull();
    expect(external.getAttribute('target')).toBe('_blank');
    expect(external.getAttribute('rel')).toBe('noopener noreferrer');
  });
});
