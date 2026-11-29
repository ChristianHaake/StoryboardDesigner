// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import InfoMenu from './InfoMenu';

afterEach(cleanup);

describe('InfoMenu', () => {
  it('exposes every content route and returns focus after Escape', () => {
    render(
      <MemoryRouter>
        <InfoMenu />
      </MemoryRouter>,
    );
    const trigger = screen.getByRole('button', { name: 'Rechtliches und Hilfe' });
    fireEvent.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    for (const route of [
      '/hilfe',
      '/beispiele',
      '/ueber',
      '/lehrkraefte',
      '/kontakt',
      '/unterstuetzung',
      '/agb',
      '/datenschutz',
      '/impressum',
    ]) {
      expect(document.querySelector(`a[href="${route}"]`)).not.toBeNull();
    }
    screen.getByRole('link', { name: 'Impressum' }).focus();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);
  });
});
