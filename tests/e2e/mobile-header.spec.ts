import { expect, test } from '@playwright/test';

for (const width of [320, 390]) {
  test(`compact mobile header and project menu remain accessible at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    const header = page.locator('header').first();
    const language = page.getByRole('combobox', { name: 'Sprache' });
    const info = page.getByRole('button', { name: 'Rechtliches und Hilfe' });
    const file = page.getByRole('button', { name: 'Datei', exact: true });
    await expect(language).toBeVisible();
    await expect(info).toBeVisible();
    await expect(file).toBeVisible();
    const headerBox = (await header.boundingBox())!;
    const languageBox = (await language.boundingBox())!;
    const fileBox = (await file.boundingBox())!;
    expect(headerBox.height).toBeLessThanOrEqual(120);
    expect(languageBox.height).toBeGreaterThanOrEqual(44);
    expect(fileBox.width).toBeGreaterThanOrEqual(44);
    expect(fileBox.height).toBeGreaterThanOrEqual(44);
    expect(fileBox.y).toBeGreaterThan(headerBox.y + headerBox.height);
    await info.click();
    const infoBox = (await page.locator('.info-menu__panel').boundingBox())!;
    expect(infoBox.x).toBeGreaterThanOrEqual(0);
    expect(infoBox.x + infoBox.width).toBeLessThanOrEqual(width);
    await page.keyboard.press('Escape');
    await file.focus();
    await page.keyboard.press('Enter');
    await expect(file).toHaveAttribute('aria-expanded', 'true');
    const menuBox = (await page.locator('.file-menu-panel').boundingBox())!;
    expect(menuBox.x).toBeGreaterThanOrEqual(0);
    expect(menuBox.x + menuBox.width).toBeLessThanOrEqual(width);
    await page.keyboard.press('Escape');
    await expect(file).toBeFocused();
    await page.emulateMedia({ media: 'print' });
    await expect(header).toBeHidden();
  });
}
