import { expect, test } from '@playwright/test';

test('image upload exposes keyboard focus on its visible target', async ({ page }) => {
  await page.goto('/beispiele');
  await page.getByRole('button', { name: 'Beispiel laden: Kurzfilm', exact: true }).click();
  const input = page.locator('input[type="file"][id^="image-upload-"]').first();
  const id = await input.getAttribute('id');
  const label = page.locator(`label[for="${id}"]`);
  await input.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(input).toBeFocused();
  await expect(label).toHaveCSS('outline-style', 'solid');
  await expect(label).toHaveCSS('outline-width', '3px');
  const image = page.locator('.scene-editor-media img').first();
  const originalSource = await image.getAttribute('src');
  await input.setInputFiles({
    name: 'unreadable.png',
    mimeType: 'image/png',
    buffer: Buffer.from('not a png'),
  });
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('.scene-editor-media [role="alert"]').first()).toBeVisible();
  await expect(image).toHaveAttribute('src', originalSource!);
  await page
    .getByRole('button', { name: /Bild.*entfernen/ })
    .first()
    .click();
  await input.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(input).toBeFocused();
  await expect(label).toHaveCSS('outline-style', 'solid');
  await expect(label).toHaveCSS('outline-width', '3px');
});

test('invalid field additions focus the blocking control and preserve the name', async ({
  page,
}) => {
  await page.goto('/beispiele');
  await page.getByRole('button', { name: 'Beispiel laden: Podcast', exact: true }).click();
  await page.getByRole('button', { name: 'Felder konfigurieren', exact: true }).click();
  const name = page.getByLabel('Bezeichnung des neuen Feldes');
  const add = page.getByRole('button', { name: 'Hinzufügen', exact: true });
  await add.click();
  await expect(name).toBeFocused();
  await expect(name).toHaveAttribute('aria-invalid', 'true');
  await name.fill('Topic choice');
  await page.getByLabel('Feldtyp', { exact: true }).selectOption('select');
  await add.click();
  const options = page.locator('#newFieldOptions');
  await expect(options).toBeFocused();
  await expect(options).toHaveAttribute('aria-invalid', 'true');
  await expect(options).toHaveAttribute('aria-describedby', 'field-options-message');
  await expect(name).toHaveValue('Topic choice');
});
