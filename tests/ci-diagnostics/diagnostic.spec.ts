import { expect, test } from '@playwright/test';

// This fixture runs only through playwright.diagnostics.config.ts, never the app suite.
test.beforeEach(async ({ page }) => {
  await page.setContent('<h1>Controlled CI artifact diagnostic</h1>');
});
test('controlled passing case', async ({ page }) => {
  await expect(page.locator('h1')).toContainText('diagnostic');
});
test('controlled flaky case', async ({ page }, info) => {
  await expect(page.locator('h1')).toBeVisible();
  expect(info.retry, 'first attempt deliberately fails').toBe(1);
});
test('controlled failure case', async ({ page }) => {
  await expect(page.locator('h1')).toBeVisible();
  expect(true, 'deliberate permanent failure for artifact retrieval').toBe(false);
});
