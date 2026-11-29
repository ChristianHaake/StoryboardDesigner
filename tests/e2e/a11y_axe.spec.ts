import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const wcagTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function scan(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(wcagTags).analyze();
  expect(
    results.violations.map(({ id, impact, nodes }) => ({
      id,
      impact,
      targets: nodes.map(({ target }) => target),
    })),
  ).toEqual([]);
}

async function reachEditor(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Kurzfilm', exact: false }).first().click();
  await page.locator('#projectName').fill('Barrierefreiheit');
  await page.getByRole('button', { name: 'Zum Editor' }).click();
}

test.describe('Automated WCAG checks', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'axe runs once in Chromium');
  test.setTimeout(120_000);

  for (const width of [320, 1280]) {
    for (const theme of ['light', 'dark', 'contrast']) {
      test(`start screen at ${width}px in ${theme} mode`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.addInitScript((value) => {
          localStorage.setItem('storyboard-creator:theme', value);
        }, theme);
        await page.goto('/');
        await scan(page);
      });
    }
  }

  test('setup, editor, menu, dialog, review and export', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Kurzfilm', exact: false }).first().click();
    await scan(page);
    await page.locator('#projectName').fill('Barrierefreiheit');
    await page.getByRole('button', { name: 'Zum Editor' }).click();
    await page.getByRole('button', { name: /Szene hinzufügen/ }).click();
    await scan(page);
    await page.getByRole('button', { name: 'Datei', exact: true }).click();
    await scan(page);
    await page.getByRole('button', { name: 'Zurücksetzen' }).click();
    await scan(page);
    await page.getByRole('alertdialog').getByRole('button', { name: 'Abbrechen' }).click();
    await page.getByRole('button', { name: 'Prüfen & Abschließen' }).click();
    await scan(page);
    await page.getByRole('button', { name: 'Weiter zum Export' }).click();
    await scan(page);
  });

  test('presentation', async ({ page }) => {
    await reachEditor(page);
    await page.getByRole('button', { name: /Szene hinzufügen/ }).click();
    await page.getByRole('link', { name: 'Präsentieren' }).first().click();
    await scan(page);
  });

  test('content pages', async ({ page }) => {
    for (const path of [
      '/hilfe',
      '/lehrkraefte',
      '/ueber',
      '/beispiele',
      '/kontakt',
      '/unterstuetzung',
      '/agb',
      '/datenschutz',
      '/impressum',
    ]) {
      await page.goto(path);
      await scan(page);
    }
  });
});
