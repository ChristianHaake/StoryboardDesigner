import { expect, test } from '@playwright/test';

test('bundled examples and their images open after an offline restart', async ({
  page,
  context,
  browserName,
}) => {
  test.skip(
    browserName === 'webkit',
    'Playwright WebKit rejects offline navigation; real Safari remains a release check.',
  );
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => null));
  // First installation controls the next navigation; prompt-mode SW does not claim this tab.
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  try {
    await page.reload();
    await page.getByRole('button', { name: 'Rechtliches und Hilfe' }).click();
    await page.getByRole('link', { name: 'Beispiele', exact: true }).click();
    await page.getByRole('button', { name: 'Beispiel laden: Kurzfilm', exact: true }).click();
    await expect(page.locator('article[id^="scene-"]')).toHaveCount(3);
    const images = page.locator('article[id^="scene-"] img');
    await expect(images).toHaveCount(3);
    await expect
      .poll(() =>
        images.evaluateAll((elements) =>
          elements.every(
            (element) =>
              (element as HTMLImageElement).complete &&
              (element as HTMLImageElement).naturalWidth > 0,
          ),
        ),
      )
      .toBe(true);
  } finally {
    await context.setOffline(false);
  }
});
