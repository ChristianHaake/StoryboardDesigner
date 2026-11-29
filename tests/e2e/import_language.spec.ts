import { expect, test } from '@playwright/test';
import { strToU8, zipSync } from 'fflate';

test('import errors use the language selected immediately before a corrupt import', async ({
  page,
}) => {
  await page.goto('/');
  await page.locator('.language-menu select').selectOption('en');
  // No reload or wait: exercise a fresh language change followed by the lazy import path.
  await page.locator('input[accept=".storyboard,.zip"]').setInputFiles({
    name: 'corrupt.storyboard',
    mimeType: 'application/zip',
    buffer: Buffer.from(zipSync({ 'data.json': strToU8('{invalid json') })),
  });
  await expect(page.getByRole('alert')).toContainText('The project data (data.json) is corrupted.');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.getByRole('alert').getByRole('button').click();
  await page.locator('.language-menu select').selectOption('de');
  await page.locator('input[accept=".storyboard,.zip"]').setInputFiles({
    name: 'corrupt.storyboard',
    mimeType: 'application/zip',
    buffer: Buffer.from(zipSync({ 'data.json': strToU8('{invalid json') })),
  });
  await expect(page.getByRole('alert')).toContainText(
    'Die Projektdaten (data.json) sind beschädigt.',
  );
});
