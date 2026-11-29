import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

async function setPreferences(page: Page, language: string, fontScale: 'normal' | 'xlarge') {
  await page.evaluate(
    ({ language, fontScale }) => {
      localStorage.setItem('storyboard-creator:lang', language);
      localStorage.setItem('storyboard-creator:fontScale', fontScale);
    },
    { language, fontScale },
  );
  await page.reload();
}

async function expectNoHorizontalOverflow(page: Page) {
  const metrics = await page.evaluate(() => {
    const innerWidth = window.innerWidth;
    return {
      innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      overflowing: Array.from(document.querySelectorAll<HTMLElement>('*'))
        .map((element) => ({ element, rect: element.getBoundingClientRect() }))
        .filter(({ rect }) => rect.width > 0 && rect.right > innerWidth + 0.5)
        .slice(0, 12)
        .map(({ element, rect }) => ({
          tag: element.tagName,
          className: element.className?.toString().slice(0, 120),
          right: Math.round(rect.right),
        })),
    };
  });
  expect(metrics.scrollWidth, JSON.stringify(metrics.overflowing)).toBeLessThanOrEqual(
    metrics.innerWidth,
  );
}

function contrast(first: string, second: string) {
  const luminance = (color: string) => {
    const values = color
      .match(/[\d.]+/g)!
      .slice(0, 3)
      .map(Number)
      .map((value) => {
        const channel = value / 255;
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
      });
    return values[0] * 0.2126 + values[1] * 0.7152 + values[2] * 0.0722;
  };
  const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

async function expectShellTargetsAreTouchSized(page: Page) {
  const undersized = await page.locator('header, footer').evaluateAll((roots) =>
    roots.flatMap((root) =>
      Array.from(root.querySelectorAll<HTMLElement>('a, button, summary, select'))
        .filter((element) => {
          const style = getComputedStyle(element);
          return (
            style.visibility !== 'hidden' &&
            style.display !== 'none' &&
            element.getClientRects().length > 0
          );
        })
        .map((element) => {
          const rect = element.getBoundingClientRect();
          return {
            name:
              element.getAttribute('aria-label') ||
              element.getAttribute('title') ||
              element.textContent?.trim() ||
              element.tagName,
            width: rect.width,
            height: rect.height,
          };
        })
        .filter(({ width, height }) => width < 44 || height < 44),
    ),
  );
  expect(undersized).toEqual([]);
}

async function openEmptyEditor(page: Page) {
  await page.goto('/');
  await page.locator('button', { hasText: 'Kurzfilm' }).click();
  await page.locator('#projectName').fill('Interface Regression');
  await page.locator('button', { hasText: 'Zum Editor' }).click();
}

test.describe('Interface polish regressions', () => {
  for (const width of [320, 390, 768, 1440]) {
    test(`family shell and real editor workflow at ${width}px`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await openEmptyEditor(page);
      await page.getByRole('button', { name: /Szene hinzufügen/ }).click();
      await page.locator('article input').first().fill('Unser Schulweg');
      await expectNoHorizontalOverflow(page);
      await expectShellTargetsAreTouchSized(page);
      await expect(page.getByRole('button', { name: 'Datei', exact: true })).toHaveCSS(
        'border-radius',
        '8px',
      );
      const menu = page.getByRole('combobox', { name: 'Sprache', exact: true });
      await expect(menu.locator('option')).toHaveText(['🇩🇪', '🇬🇧', '🇪🇸', '🇫🇷', '🇳🇱']);
      const identityBox = await page
        .locator('header')
        .first()
        .getByRole('link', { name: 'Storyboard-Creator', exact: true })
        .boundingBox();
      const menuBox = await menu.boundingBox();
      expect(identityBox).not.toBeNull();
      expect(menuBox).not.toBeNull();
      expect(
        identityBox!.x + identityBox!.width <= menuBox!.x ||
          menuBox!.x + menuBox!.width <= identityBox!.x ||
          identityBox!.y + identityBox!.height <= menuBox!.y ||
          menuBox!.y + menuBox!.height <= identityBox!.y,
      ).toBe(true);
      const repository = page.locator('footer a[href*="github.com"]');
      await repository.focus();
      await expect(repository.locator('span')).toBeVisible();
      await expect(repository).toHaveAttribute('rel', 'noopener noreferrer');
      await repository.evaluate((element) => element.blur());
      for (const theme of ['dark', 'contrast', 'light']) {
        await page.evaluate((value) => {
          localStorage.setItem('storyboard-creator:theme', value);
          if (value === 'light') document.documentElement.removeAttribute('data-theme');
          else document.documentElement.setAttribute('data-theme', value);
        }, theme);
        if (theme === 'light') await expect(page.locator('html')).not.toHaveAttribute('data-theme');
        else await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        await expectNoHorizontalOverflow(page);
        await expectShellTargetsAreTouchSized(page);
        const supportColors = await page.locator('.family-footer__support').evaluate((element) => {
          const style = getComputedStyle(element);
          return [style.color, style.backgroundColor];
        });
        expect(contrast(...(supportColors as [string, string]))).toBeGreaterThanOrEqual(4.5);
        await menu.focus();
        await expect(menu).toBeFocused();
        await expect(menu).toHaveCSS('outline-style', 'solid');
        await expect
          .poll(
            async () => {
              const colors = await menu.evaluate((element) => [
                getComputedStyle(element).outlineColor,
                getComputedStyle(element).backgroundColor,
              ]);
              return contrast(...(colors as [string, string]));
            },
            { message: `Visible language-menu focus contrast in ${theme}` },
          )
          .toBeGreaterThanOrEqual(3);
        await expect
          .poll(
            async () => {
              const colors = await page
                .locator('article input')
                .first()
                .evaluate((element) => [
                  getComputedStyle(element).caretColor,
                  getComputedStyle(element.closest('article')!).backgroundColor,
                ]);
              return contrast(...(colors as [string, string]));
            },
            { message: `Visible editing caret contrast in ${theme}` },
          )
          .toBeGreaterThanOrEqual(3);
        await page
          .locator('footer')
          .getByRole('link', { name: 'Unterstützen', exact: true })
          .click();
        const back = page.getByRole('link', { name: '← Zurück zur App', exact: true });
        await expect
          .poll(
            async () => {
              const colors = await back.evaluate((element) => [
                getComputedStyle(element).color,
                getComputedStyle(element.closest('main')!).backgroundColor,
              ]);
              return contrast(...(colors as [string, string]));
            },
            { message: `Support back-link text contrast in ${theme}` },
          )
          .toBeGreaterThanOrEqual(4.5);
        await page.getByRole('button', { name: 'Rechtliches und Hilfe' }).click();
        const help = page
          .getByRole('navigation', { name: 'Rechtliches und Hilfe' })
          .getByRole('link', { name: 'Hilfe', exact: true });
        await help.hover();
        await expect
          .poll(
            async () => {
              const colors = await help.evaluate((element) => [
                getComputedStyle(element).color,
                getComputedStyle(element).backgroundColor,
              ]);
              return contrast(...(colors as [string, string]));
            },
            { message: `Information menu hover text contrast in ${theme}` },
          )
          .toBeGreaterThanOrEqual(4.5);
        await page.keyboard.press('Escape');
        await back.click();
        await expect(page.locator('article input').first()).toHaveValue('Unser Schulweg');
      }
      await page.getByRole('button', { name: 'Prüfen & Abschließen', exact: true }).click();
      await expect(
        page.getByRole('button', { name: 'Szene 1 bearbeiten', exact: true }),
      ).toBeVisible();
      await page.getByRole('button', { name: 'Szene 1 bearbeiten', exact: true }).click();
      await expect(page.locator('article input').first()).toHaveValue('Unser Schulweg');
      await expect(page.locator('article').first()).toBeFocused();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.evaluate(
        () =>
          new Promise<void>((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      );
      await page.screenshot({ path: testInfo.outputPath(`editor-${width}.png`), fullPage: true });
      await page.locator('footer').getByRole('link', { name: 'Unterstützen', exact: true }).click();
      await expect(page.locator('#main')).toBeFocused();
      await expectNoHorizontalOverflow(page);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: testInfo.outputPath(`support-${width}.png`), fullPage: true });
    });
  }
  test('localized shell does not overflow at responsive boundaries and large text', async ({
    page,
  }) => {
    await page.goto('/');

    for (const width of [320, 390, 601, 768]) {
      await page.setViewportSize({ width, height: 844 });
      for (const language of ['de', 'en', 'es', 'fr']) {
        await setPreferences(page, language, width <= 390 ? 'xlarge' : 'normal');
        await expectNoHorizontalOverflow(page);
      }
    }
  });

  test('mobile document actions keep unique names and shell targets are 44px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 });
    await page.goto('/');
    await setPreferences(page, 'de', 'xlarge');
    await openEmptyEditor(page);

    await page.getByRole('button', { name: 'Export', exact: true }).click();
    const exportMenu = page.locator('.project-action-bar__export-menu');
    const present = exportMenu.getByRole('button', { name: 'Präsentieren', exact: true });
    const print = exportMenu.getByRole('button', { name: 'Drucken', exact: true });
    const pdf = exportMenu.getByRole('button', { name: 'PDF', exact: true });
    await expect(present).toBeDisabled();
    await expect(print).toBeDisabled();
    await expect(pdf).toBeDisabled();
    await page.getByRole('button', { name: 'Rechtliches und Hilfe' }).click();
    await expect(
      page
        .getByRole('navigation', { name: 'Rechtliches und Hilfe' })
        .getByRole('link', { name: 'Für Lehrkräfte' }),
    ).toBeVisible();

    await expectShellTargetsAreTouchSized(page);
    await expectNoHorizontalOverflow(page);
  });

  test('PWA update notice leaves the mobile project actions reachable', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 });
    await openEmptyEditor(page);
    await page.evaluate(() => {
      const notice = document.createElement('div');
      notice.className =
        'pwa-update-prompt fixed right-4 bottom-4 left-4 z-[60] mx-auto flex max-w-lg items-center justify-between gap-3 rounded-xl bg-slate-950 px-4 py-3 text-sm text-white';
      notice.setAttribute('role', 'status');
      notice.innerHTML =
        '<span>Update verfügbar</span><button type="button" class="min-h-11">Später</button>';
      document.querySelector('#root')?.append(notice);
    });
    await expect(page.locator('.pwa-update-prompt')).toBeVisible();
    await expect(page.locator('.project-action-bar')).toHaveCSS('position', 'relative');
    await page.getByRole('button', { name: 'Export', exact: true }).click();
    await expect(page.locator('.project-action-bar__export-menu')).toBeVisible();
  });

  test('shell and scene-title targets remain 44px at the 640px reflow proxy', async ({ page }) => {
    await page.setViewportSize({ width: 640, height: 720 });
    await page.goto('/');
    await setPreferences(page, 'de', 'normal');

    await expectShellTargetsAreTouchSized(page);
    await expectNoHorizontalOverflow(page);

    await openEmptyEditor(page);
    await page.locator('button', { hasText: 'Szene hinzufügen' }).click();
    const sceneTitle = page.getByRole('textbox', { name: 'Szene 1', exact: true });
    const sceneTitleBox = await sceneTitle.boundingBox();
    expect(sceneTitleBox).not.toBeNull();
    expect(sceneTitleBox!.width).toBeGreaterThanOrEqual(44);
    expect(sceneTitleBox!.height).toBeGreaterThanOrEqual(43.99);
  });

  test('step changes move focus to the new heading', async ({ page }) => {
    await page.goto('/');
    await page.locator('button', { hasText: 'Kurzfilm' }).click();
    await expect(page.locator('h1')).toBeFocused();
    await page.locator('#projectName').fill('Focus Regression');
    await page.locator('button', { hasText: 'Zum Editor' }).click();
    await expect(page.locator('h1', { hasText: 'Focus Regression' })).toBeFocused();

    await page.locator('button', { hasText: 'Szene hinzufügen' }).click();
    await page.locator('button', { hasText: 'Prüfen & Abschließen' }).click();
    await expect(page.locator('h1', { hasText: 'Projekt prüfen' })).toBeFocused();
    await page.locator('button', { hasText: 'Weiter zum Export' }).click();
    // Die Szene ist leer, daher der neutrale Export-Titel.
    await expect(page.locator('h1', { hasText: 'Dein Storyboard exportieren' })).toBeFocused();
  });

  test('sticky desktop header keeps stable geometry and does not intercept body actions', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await openEmptyEditor(page);
    const addScene = page.locator('button', { hasText: 'Szene hinzufügen' });
    await addScene.click();
    await addScene.click();
    await addScene.click();

    const header = page.locator('header').first();
    const before = await header.boundingBox();
    await page.evaluate(() => window.scrollTo(0, 600));
    const after = await header.boundingBox();
    expect(before).not.toBeNull();
    expect(after).not.toBeNull();
    expect(after!.height).toBeCloseTo(before!.height, 0);
    expect(after!.y).toBeCloseTo(0, 0);

    await page.getByRole('button', { name: 'Rechtliches und Hilfe' }).click();
    await page
      .getByRole('navigation', { name: 'Rechtliches und Hilfe' })
      .getByRole('button', { name: 'Kommentare' })
      .click();
    await expect(page.locator('section[aria-label^="Kommentare zu Szene"]')).toHaveCount(3);
    await addScene.click();
    await expect(page.getByLabel('Handlung / Bildbeschreibung')).toHaveCount(4);
  });
});

test.describe('Reduced motion regressions', () => {
  test('production CSS collapses transition and animation durations', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect
      .poll(() =>
        page.evaluate(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches),
      )
      .toBe(true);

    const longestDurationMs = await page.locator('body').evaluate((body) => {
      const durationInMs = (value: string) =>
        value.split(',').map((duration) => {
          const normalized = duration.trim();
          const numeric = Number.parseFloat(normalized);
          return normalized.endsWith('ms') ? numeric : numeric * 1000;
        });

      return Math.max(
        0,
        ...Array.from(body.querySelectorAll<HTMLElement>('*')).flatMap((element) => {
          const style = getComputedStyle(element);
          return [
            ...durationInMs(style.transitionDuration),
            ...durationInMs(style.animationDuration),
          ];
        }),
      );
    });

    expect(longestDurationMs).toBeLessThanOrEqual(0.01);
  });
});
