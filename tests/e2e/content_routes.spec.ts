import { expect, test } from '@playwright/test';

async function openInfoMenu(page: import('@playwright/test').Page) {
  await page.getByRole('button', { name: 'Rechtliches und Hilfe' }).click();
}

test('examples replace existing work only after confirmation', async ({ page }) => {
  await page.goto('/');
  await page
    .getByRole('button', { name: /Kurzfilm/ })
    .first()
    .click();
  await page.getByLabel('Projektname *').fill('Mein eigenes Projekt');
  await page.getByRole('button', { name: 'Zum Editor' }).click();
  await page.getByRole('button', { name: '+ Szene hinzufügen' }).click();
  await page.getByLabel('Szene 1', { exact: true }).fill('Eigene Szene');

  await openInfoMenu(page);
  await page
    .getByRole('navigation', { name: 'Rechtliches und Hilfe' })
    .getByRole('link', { name: 'Beispiele' })
    .click();
  await expect(page).toHaveURL(/\/beispiele$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Mit Beispiel starten');
  const podcast = page.getByRole('button', { name: 'Beispiel laden: Podcast' });
  await podcast.click();
  const dialog = page.getByRole('alertdialog');
  await expect(dialog).toContainText('aktuelle Projekt');
  await dialog.getByRole('button', { name: 'Abbrechen' }).click();
  await expect(page).toHaveURL(/\/beispiele$/);
  await page.getByRole('link', { name: '← Zurück zur App' }).click();
  await expect(page.getByLabel('Szene 1', { exact: true })).toHaveValue('Eigene Szene');

  await openInfoMenu(page);
  await page
    .getByRole('navigation', { name: 'Rechtliches und Hilfe' })
    .getByRole('link', { name: 'Beispiele' })
    .click();
  await page.getByRole('button', { name: 'Beispiel laden: Podcast' }).click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Ersetzen' }).click();
  await expect(page).toHaveURL(/\/editor$/);
  await expect(page.getByText('Beispiel: Podcast', { exact: true })).toBeVisible();
  await expect(page.locator('article[id^="scene-"]')).toHaveCount(3);
  await expect(page.locator('article[id^="scene-"] input').first()).not.toHaveValue('Eigene Szene');
});

test('contact route has a plain email link and unknown routes show a localized 404', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/kontakt');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kontakt');
  await expect(page.locator('a[href="mailto:apps@haak3.de"]')).toHaveText('apps@haak3.de');
  await openInfoMenu(page);
  await expect(
    page
      .getByRole('navigation', { name: 'Rechtliches und Hilfe' })
      .getByRole('link', { name: 'Beispiele' }),
  ).toBeVisible();
  await expect(
    page
      .getByRole('navigation', { name: 'Rechtliches und Hilfe' })
      .getByRole('link', { name: 'Kontakt' }),
  ).toBeVisible();

  await page.getByRole('combobox', { name: 'Sprache' }).selectOption('nl');
  await page.goto('/bestaat-niet');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pagina niet gevonden');
  await expect(page).toHaveTitle('Pagina niet gevonden – Storyboard-Creator');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await page.getByRole('link', { name: 'Terug naar de app' }).click();
  await expect(page).toHaveURL('/');
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  const width = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  expect(width[0]).toBeLessThanOrEqual(width[1] ?? 0);
});

test('terms route is directly reachable with a title and information menu link', async ({
  page,
}) => {
  await page.goto('/agb');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nutzungsbedingungen');
  await expect(page).toHaveTitle('AGB – Storyboard-Creator');
  await openInfoMenu(page);
  await expect(
    page
      .getByRole('navigation', { name: 'Rechtliches und Hilfe' })
      .getByRole('link', { name: 'AGB' }),
  ).toHaveAttribute('href', '/agb');
});

test('more-apps link stays visible and safe in every language on narrow screens', async ({
  page,
}) => {
  const labels = {
    de: 'Weitere Apps',
    en: 'More apps',
    es: 'Más aplicaciones',
    fr: 'Autres applications',
    nl: 'Meer apps',
  } as const;
  for (const width of [320, 360]) {
    await page.setViewportSize({ width, height: 700 });
    await page.goto('/kontakt');
    for (const [language, label] of Object.entries(labels)) {
      await page.locator('.language-menu select').selectOption(language);
      const link = page.locator('footer').getByRole('link', { name: label });
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('href', 'https://haak3.de/apps-fur-die-schule/');
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      const box = await link.boundingBox();
      expect(box?.height).toBeGreaterThanOrEqual(44);
      expect(box?.width).toBeGreaterThanOrEqual(44);
    }
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(width);
  }
});
