// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ContactPage from './ContactPage';
import SupportPage from './SupportPage';

afterEach(cleanup);

describe('contact and support destinations', () => {
  it('provides the confirmed Creator profiles as safe links with visible names', () => {
    render(
      <MemoryRouter>
        <ContactPage />
      </MemoryRouter>,
    );
    for (const [name, href] of [
      ['LinkedIn', 'https://www.linkedin.com/in/christianhaake/'],
      ['Instagram', 'https://www.instagram.com/_haake/'],
      ['Threads', 'https://www.threads.com/@_haake'],
    ]) {
      const link = screen.getByRole('link', { name });
      expect(link.getAttribute('href')).toBe(href);
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toBe('noopener noreferrer');
      expect(link.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('offers distinct Creator forms after the coffee action and keeps general email', () => {
    render(
      <MemoryRouter>
        <SupportPage />
      </MemoryRouter>,
    );
    const links = screen.getAllByRole('link');
    const coffee = screen.getByRole('link', { name: 'Spendier mir einen Kaffee' });
    for (const [name, id] of [
      ['Fehler melden', '69a50efc-0474-445e-8f01-66eb6b747cc1'],
      ['Funktion vorschlagen', '50d4fc51-bff4-4e21-b46e-8fd987b90d24'],
    ]) {
      const link = screen.getByRole('link', { name });
      expect(link.getAttribute('href')).toBe(
        `https://haak3.atlassian.net/jira/software/form/${id}`,
      );
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toBe('noopener noreferrer');
      expect(links.indexOf(link)).toBeGreaterThan(links.indexOf(coffee));
    }
    expect(screen.getByRole('link', { name: 'apps@haak3.de' }).getAttribute('href')).toBe(
      'mailto:apps@haak3.de?subject=Storyboard-Creator',
    );
  });
});
