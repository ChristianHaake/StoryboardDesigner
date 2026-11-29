import { expect, test } from '@playwright/test';

const forms = [
  'https://haak3.atlassian.net/jira/software/form/69a50efc-0474-445e-8f01-66eb6b747cc1',
  'https://haak3.atlassian.net/jira/software/form/50d4fc51-bff4-4e21-b46e-8fd987b90d24',
] as const;
const locales = [
  ['de', 'Fehler melden', 'Funktion vorschlagen'],
  ['en', 'Report an error', 'Suggest a feature'],
  ['es', 'Informar de un error', 'Proponer una función'],
  ['fr', 'Signaler une erreur', 'Proposer une fonctionnalité'],
  ['nl', 'Een fout melden', 'Een functie voorstellen'],
] as const;

test('contact and feedback destinations stay usable in all five languages at 320px', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  for (const [language, error, feature] of locales) {
    await page.goto('/unterstuetzung');
    await page.locator('.language-menu select').selectOption(language);
    const coffee = page.locator('main a[href="https://www.buymeacoffee.com/Haake"]');
    await expect(coffee).toBeVisible();
    const bounds = await coffee.boundingBox();
    expect(bounds!.height).toBeGreaterThanOrEqual(44);
    expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(720);
    for (const route of ['/unterstuetzung', '/hilfe']) {
      await page.goto(route);
      for (const [index, name] of [error, feature].entries()) {
        const link = page.getByRole('link', { name, exact: true });
        await expect(link).toHaveAttribute('href', forms[index]);
        await expect(link).toHaveAttribute('target', '_blank');
        await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
        if (route === '/unterstuetzung') {
          const rect = await link.boundingBox();
          expect(rect!.height).toBeGreaterThanOrEqual(44);
          expect(rect!.width).toBeGreaterThanOrEqual(44);
        }
      }
    }
    await page.goto('/kontakt');
    for (const name of ['LinkedIn', 'Instagram', 'Threads']) {
      const link = page.getByRole('link', { name, exact: true });
      await expect(link).toBeVisible();
      await expect(link.locator('svg').first()).toHaveAttribute('aria-hidden', 'true');
      const rect = await link.boundingBox();
      expect(rect!.height).toBeGreaterThanOrEqual(44);
      expect(rect!.width).toBeGreaterThanOrEqual(44);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
});
