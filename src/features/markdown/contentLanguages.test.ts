import { describe, expect, it } from 'vitest';

const languages = ['de', 'en', 'es', 'fr', 'nl'] as const;
const pages = ['hilfe', 'lehrkraefte', 'ueber', 'agb', 'datenschutz', 'impressum'] as const;
const contents = import.meta.glob<string>(
  '../../content/{hilfe,lehrkraefte,ueber,agb,datenschutz,impressum}*.md',
  {
    query: '?raw',
    import: 'default',
    eager: true,
  },
);

function content(page: string, language: string) {
  const suffix = language === 'de' ? '' : `.${language}`;
  return contents[`../../content/${page}${suffix}.md`] ?? '';
}

describe('translated content pages', () => {
  for (const page of pages) {
    it(`${page} keeps its heading structure in every language`, () => {
      const headings = (text: string) =>
        [...text.matchAll(/^(#{1,3}) .+$/gm)].map((match) => match[1]?.length);
      const reference = headings(content(page, 'de'));
      for (const language of languages) {
        const text = content(page, language);
        expect(text.length, `${page}.${language} has content`).toBeGreaterThan(100);
        expect(headings(text), `${page}.${language} heading levels`).toEqual(reference);
      }
    });
  }

  for (const page of ['agb', 'datenschutz', 'impressum'] as const) {
    it(`${page} identifies every translation as an AI draft and links to German`, () => {
      for (const language of languages.slice(1)) {
        const text = content(page, language);
        expect(text, `${page}.${language} has an AI translation notice`).toMatch(/AI|IA/i);
        expect(text, `${page}.${language} links to German`).toContain(`](/${page}?lang=de)`);
        expect(text, `${page}.${language} says German is authoritative`).toMatch(
          /authoritative|autoritativa|fait foi|leidend/i,
        );
        expect(text, `${page}.${language} says operator review is pending`).toMatch(
          /review.*operator|operador.*revis|examin.*exploitant|exploitant.*beoordeeld/i,
        );
      }
      expect(content(page, 'de')).toMatch(/Entwurf.*Betreiber.*prüfen/i);
    });
  }

  it('privacy translations disclose Cloudflare Web Analytics without denying analytics', () => {
    for (const language of languages) {
      const text = content('datenschutz', language);
      expect(text).toMatch(/Cloudflare Web Analytics/);
      expect(text).toContain('cloudflareinsights.com/cdn-cgi/rum');
      expect(text).not.toMatch(
        /keine Analyse|no analytics|sin análisis|aucun.*analytique|geen analytics/i,
      );
    }
  });

  it('help contents link to every section in order', () => {
    for (const language of languages) {
      const text = content('hilfe', language);
      const sectionCount = [...text.matchAll(/^## .+$/gm)].length;
      const links = [...text.matchAll(/\]\(#section-(\d+)\)/g)].map((match) => Number(match[1]));
      expect(links, `hilfe.${language} table of contents`).toEqual(
        Array.from({ length: sectionCount }, (_, index) => index + 1),
      );
    }
  });

  it('help offers both assigned Creator feedback forms in every language', () => {
    for (const language of languages) {
      const text = content('hilfe', language);
      expect(text).toContain(
        'https://haak3.atlassian.net/jira/software/form/69a50efc-0474-445e-8f01-66eb6b747cc1',
      );
      expect(text).toContain(
        'https://haak3.atlassian.net/jira/software/form/50d4fc51-bff4-4e21-b46e-8fd987b90d24',
      );
      expect(text).toContain('mailto:apps@haak3.de');
    }
  });
});
