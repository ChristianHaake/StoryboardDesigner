import { expect, test } from '@playwright/test';

const translations = [
  { language: 'en', terms: 'Terms of Use', privacy: 'Privacy Notice', imprint: 'Imprint' },
  {
    language: 'es',
    terms: 'Condiciones de uso',
    privacy: 'Política de privacidad',
    imprint: 'Aviso legal',
  },
  {
    language: 'fr',
    terms: 'Conditions d’utilisation',
    privacy: 'Politique de confidentialité',
    imprint: 'Mentions légales',
  },
  {
    language: 'nl',
    terms: 'Gebruiksvoorwaarden',
    privacy: 'Privacyverklaring',
    imprint: 'Colofon',
  },
] as const;

test('legal pages are directly reachable in each translated interface language', async ({
  page,
}) => {
  for (const translation of translations) {
    await page.goto('/');
    await page.locator('.language-menu select').selectOption(translation.language);

    for (const [path, heading] of [
      ['/agb', translation.terms],
      ['/datenschutz', translation.privacy],
      ['/impressum', translation.imprint],
    ] as const) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading);
      await expect(page.locator('main [lang]')).toHaveAttribute('lang', translation.language);
      await expect(
        page.getByText(
          /AI-generated translation|Traducción generada por IA|Traduction générée par IA|AI-vertaling/,
        ),
      ).toBeVisible();
      const germanVersion = page.locator(`main a[href="${path}?lang=de"]`);
      await expect(germanVersion).toHaveCount(1);
      await expect(
        page.getByRole('link', {
          name: /Back to the app|Volver a la aplicación|Retour à l’application|Terug naar de app/,
        }),
      ).toBeVisible();
      await germanVersion.click();
      await expect(page.locator('main [lang]')).toHaveAttribute('lang', 'de');
      await expect(page.locator('.language-menu select')).toHaveValue(translation.language);
      await page.reload();
      await expect(page.locator('main [lang]')).toHaveAttribute('lang', 'de');
      await page.goBack();
      await expect(page.locator('main [lang]')).toHaveAttribute('lang', translation.language);
    }
  }
});
