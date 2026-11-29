import { expect, test } from '@playwright/test';

test('format change from setup retains project and scenes', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Kurzfilm/ }).click();
  await page.locator('#projectName').fill('Formatwechsel');
  await page.getByRole('button', { name: 'Zum Editor' }).click();
  await page.getByRole('button', { name: 'Szene hinzufügen' }).click();
  await page.locator('input[placeholder="Szene 1"]').fill('Erhaltene Szene');
  await page.getByRole('button', { name: 'Zurück zu Einrichten' }).click();
  await page.getByRole('button', { name: 'Format ändern' }).click();
  await page.getByRole('tab', { name: 'Bildgeschichte' }).click();
  await page.getByRole('button', { name: /Comic/ }).click();

  await expect(page.locator('#projectName')).toHaveValue('Formatwechsel');
  await page.getByRole('button', { name: 'Zum Editor' }).click();
  await expect(page.locator('input[placeholder="Szene 1"]')).toHaveValue('Erhaltene Szene');
});
