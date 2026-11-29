import { test, expect } from '@playwright/test';

test('mobile print keeps planning fields together in a paginated flow', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('button', { hasText: 'Kurzfilm' }).first().click();
  await page.locator('#projectName').fill('Test Druck');
  await page.locator('button', { hasText: 'Zum Editor' }).click();
  for (const id of ['logline', 'objective', 'roles', 'resources']) {
    await page.locator(`#${id}`).fill(`${id} ` + 'Testinhalt für den Umbruch. '.repeat(22));
  }
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.print-planning-fields')).toHaveCSS('display', 'block');
  await expect(page.locator('.print-planning-fields > div').first()).toHaveCSS('break-inside', 'avoid');
  await expect(page.locator('.family-app')).toHaveCSS('display', 'block');
  if (testInfo.project.name === 'chromium') {
    await page.pdf({ path: testInfo.outputPath('mobile-print.pdf'), printBackground: true, preferCSSPageSize: true });
  }
});
