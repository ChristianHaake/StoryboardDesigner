import { expect, test, type Page } from '@playwright/test';

async function waitForSavedScene(page: Page, title: string) {
  // The visible saved label may still describe the previous write. Wait for
  // the actual debounced IndexedDB payload before testing reload persistence.
  await expect
    .poll(
      () =>
        page.evaluate(async () => {
          const value = await new Promise<unknown>((resolve, reject) => {
            const request = indexedDB.open('keyval-store', 1);
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
              const db = request.result;
              const read = db
                .transaction('keyval', 'readonly')
                .objectStore('keyval')
                .get('storyboard-creator:v1:currentProject');
              read.onsuccess = () => {
                resolve(read.result);
                db.close();
              };
              read.onerror = () => {
                reject(read.error);
                db.close();
              };
            };
          });
          return JSON.stringify(value);
        }),
      { timeout: 10000 },
    )
    .toContain(JSON.stringify(title));
}

test.describe('Content pages and navigation', () => {
  test('every route and wizard step has its own document title', async ({ page }) => {
    const routes: [string, string][] = [
      ['/hilfe', 'Hilfe'],
      ['/ueber', 'Über'],
      ['/lehrkraefte', 'Für Lehrkräfte'],
      ['/datenschutz', 'Datenschutz'],
      ['/impressum', 'Impressum'],
      ['/unterstuetzung', 'Unterstützen'],
      ['/beispiele', 'Beispiele'],
      ['/kontakt', 'Kontakt'],
    ];
    for (const [path, title] of routes) {
      await page.goto(path);
      await expect(page).toHaveTitle(`${title} – Storyboard-Creator`);
    }
    await page.goto('/');
    await expect(page).toHaveTitle('Format – Storyboard-Creator');
    await page.locator('button', { hasText: 'Kurzfilm' }).first().click();
    await expect(page).toHaveTitle('Einrichten – Storyboard-Creator');
  });

  test('es/fr/nl UI shows translated content pages with matching lang attributes', async ({
    page,
  }) => {
    await page.goto('/');
    for (const [lang, titles] of [
      ['es', ['Ayuda', 'Para docentes', 'Acerca de Storyboard-Creator']],
      ['fr', ['Aide', 'Pour les enseignants', 'À propos de Storyboard-Creator']],
      ['nl', ['Hulp', 'Voor docenten', 'Over Storyboard-Creator']],
    ] as const) {
      await page.evaluate((value) => localStorage.setItem('storyboard-creator:lang', value), lang);
      for (const [index, path] of ['/hilfe', '/lehrkraefte', '/ueber'].entries()) {
        await page.goto(path);
        await expect(page.locator('html')).toHaveAttribute('lang', lang);
        await expect(page.locator('.prose')).toHaveAttribute('lang', lang);
        await expect(page.getByRole('note')).toHaveCount(0);
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(titles[index]);
      }
    }

    await page.goto('/datenschutz');
    await expect(page.locator('.prose')).toHaveAttribute('lang', 'nl');
    await expect(page.getByRole('note')).toHaveCount(0);
    await expect(page.getByText(/AI-vertaling van de/)).toBeVisible();
  });

  test('de UI shows German help without a language note', async ({ page }) => {
    await page.goto('/hilfe');
    await expect(page.locator('.prose')).toHaveAttribute('lang', 'de');
    await expect(page.getByRole('note')).toHaveCount(0);
  });

  test('Dutch language selection preserves an edited scene', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Kurzfilm', exact: false }).first().click();
    await page.locator('#projectName').fill('Taaltest');
    await page.getByRole('button', { name: 'Zum Editor', exact: true }).click();
    await page.getByRole('button', { name: /Szene hinzufügen/ }).click();
    const sceneTitle = page.locator('article input').first();
    await sceneTitle.fill('Mijn scène');
    await page.getByRole('combobox', { name: 'Sprache' }).selectOption('nl');
    await expect(page.locator('html')).toHaveAttribute('lang', 'nl');
    await expect(sceneTitle).toHaveValue('Mijn scène');
    await page.getByRole('combobox', { name: 'Taal' }).selectOption('de');
    await expect(sceneTitle).toHaveValue('Mijn scène');
  });

  test('review step jumps to the chosen scene in the editor', async ({ page }) => {
    await page.goto('/');
    await page.locator('button', { hasText: 'Kurzfilm' }).first().click();
    await page.locator('#projectName').fill('Sprung Test');
    await page.locator('button', { hasText: 'Zum Editor' }).click();
    for (let i = 0; i < 3; i++) {
      await page.locator('button', { hasText: 'Szene hinzufügen' }).click();
    }
    await page.locator('button', { hasText: 'Prüfen & Abschließen' }).click();

    await page.getByRole('button', { name: 'Szene 3 bearbeiten' }).click();

    const thirdCard = page.locator('article[id^="scene-"]').nth(2);
    await expect(thirdCard).toBeFocused();
    await expect(thirdCard).toBeInViewport();
    await expect(page).toHaveTitle('Storyboard – Storyboard-Creator');
  });

  test('support navigation and language selection preserve edited scenes and focus', async ({
    page,
  }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Kurzfilm', exact: false }).first().click();
    await page.locator('#projectName').fill('Erhaltener Arbeitsstand');
    await page.getByRole('button', { name: 'Zum Editor', exact: true }).click();
    await page.getByRole('button', { name: /Szene hinzufügen/ }).click();
    await page.locator('article input').first().fill('Eigener Szenentitel');
    const support = page.locator('footer').getByRole('link', { name: 'Unterstützen', exact: true });
    await support.click();
    await expect(page).toHaveURL(/\/unterstuetzung$/);
    await expect(page.locator('#main')).toBeFocused();
    const coffee = page.locator('main a[href*="buymeacoffee"]');
    await expect(coffee).toHaveAttribute('href', 'https://www.buymeacoffee.com/Haake');
    await expect(coffee).toHaveAttribute('target', '_blank');
    await expect(coffee).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(page.locator('footer a[href*="buymeacoffee"]')).toHaveCount(0);
    await page.getByRole('link', { name: '← Zurück zur App', exact: true }).click();
    await expect(support).toBeFocused();
    await expect(page.locator('article input').first()).toHaveValue('Eigener Szenentitel');
    await page.getByRole('combobox', { name: 'Sprache', exact: true }).selectOption('en');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('article input').first()).toHaveValue('Eigener Szenentitel');
    await page.locator('footer').getByRole('link', { name: 'Support', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Support');
    await page.goBack();
    await expect(page.locator('article input').first()).toHaveValue('Eigener Szenentitel');
    await page.goForward();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Support');
  });

  test('language selection remains usable when localStorage is blocked', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new Error('blocked');
        },
      });
    });
    await page.goto('/');
    await page.getByRole('combobox').selectOption('en');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(
      page.getByRole('button', { name: 'Short Film', exact: false }).first(),
    ).toBeVisible();
  });

  test('offline app and support route retain the saved project', async ({
    page,
    context,
    browserName,
  }) => {
    await page.goto('/');
    await page
      .getByRole('button', { name: /Kurzfilm/ })
      .first()
      .click();
    await page.locator('#projectName').fill('Offline erhalten');
    await page.getByRole('button', { name: 'Zum Editor', exact: true }).click();
    await page.getByRole('button', { name: /Szene hinzufügen/ }).click();
    await page.locator('article input').first().fill('Offline-Szene');
    await waitForSavedScene(page, 'Offline-Szene');
    await expect(page.locator('header').first().getByRole('status')).toContainText('Gespeichert');
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => null));
    await page.reload();
    await expect(page.locator('article input').first()).toHaveValue('Offline-Szene');
    await context.setOffline(true);
    await expect.poll(() => page.evaluate(() => navigator.onLine)).toBe(false);
    // Playwright WebKit currently rejects offline navigation, including SPA
    // route changes (microsoft/playwright#42775). Verify editing and local
    // persistence there; real Safari offline navigation remains a release check.
    if (browserName === 'webkit') {
      await page.locator('article input').first().fill('Offline in WebKit bearbeitet');
      await waitForSavedScene(page, 'Offline in WebKit bearbeitet');
      await expect(page.locator('header').first().getByRole('status')).toContainText('Gespeichert');
      await context.setOffline(false);
      await page.reload();
      await expect(page.locator('article input').first()).toHaveValue(
        'Offline in WebKit bearbeitet',
      );
      return;
    }
    await page.reload();
    await expect(page.locator('article input').first()).toHaveValue('Offline-Szene');
    await page.locator('footer').getByRole('link', { name: 'Unterstützen', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Unterstützen');
    await page.getByRole('link', { name: '← Zurück zur App', exact: true }).click();
    await expect(page.locator('article input').first()).toHaveValue('Offline-Szene');
    await context.setOffline(false);
  });
});
