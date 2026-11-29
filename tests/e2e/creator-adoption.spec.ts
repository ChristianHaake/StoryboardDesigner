import { expect, test } from '@playwright/test';
import { expectCreatorFooter } from '../creator/creator-footer-contract';
import { expectCreatorDialogCancellation } from '../creator/creator-dialog-contract';
import { creatorCopy } from '../../src/creator/creator-copy';
import de from '../../src/shared/i18n/de';
import en from '../../src/shared/i18n/en';
import fr from '../../src/shared/i18n/fr';
import es from '../../src/shared/i18n/es';
import nl from '../../src/shared/i18n/nl';

for (const [locale, copy] of Object.entries({ de, en, fr, es, nl })) {
  test(`Creator footer and cancellation preserve work in ${locale} at narrow widths`, async ({
    page,
  }) => {
    await page.goto('/');
    await page
      .getByRole('button', { name: /Kurzfilm/ })
      .first()
      .click();
    await page.locator('#projectName').fill('Creator contract project');
    await page.getByRole('button', { name: 'Zum Editor', exact: true }).click();
    await page.getByRole('button', { name: /Szene hinzufügen/ }).click();
    await page.locator('article[id^="scene-"] input').first().fill('Preserved scene');
    await page.locator('.language-menu select').selectOption(locale);
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    for (const width of [320, 360]) {
      await page.setViewportSize({ width, height: 900 });
      await expectCreatorFooter(page, creatorCopy[locale as keyof typeof creatorCopy].moreApps);
    }
    await page.getByRole('button', { name: copy.footer.infoNav }).click();
    await page.getByRole('link', { name: copy.footer.examples, exact: true }).click();
    const trigger = page.getByRole('button', {
      name: `${copy.wizard.useTemplate}: ${copy.format.shortFilm}`,
      exact: true,
    });
    await expectCreatorDialogCancellation(page, trigger, copy.confirm.replace, copy.confirm.cancel);
    await page.getByRole('link', { name: copy.markdown.backToEditor, exact: true }).click();
    await expect(page.locator('article[id^="scene-"] input').first()).toHaveValue(
      'Preserved scene',
    );
  });
}
