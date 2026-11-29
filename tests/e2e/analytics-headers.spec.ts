import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const beaconUrl = 'https://static.cloudflareinsights.com/beacon.min.js';
const reportUrl = 'https://cloudflareinsights.com/cdn-cgi/rum';

// Route interception must remain independent of an installed service worker.
test.use({ serviceWorkers: 'block' });

function builtPolicy() {
  const policy = readFileSync('dist/_headers', 'utf8').match(
    /^ +Content-Security-Policy: (.+)$/m,
  )?.[1];
  if (!policy) throw new Error('Built deployment headers lack Content-Security-Policy');
  expect(policy).toContain('upgrade-insecure-requests');
  // Production uses HTTPS. This HTTP-only fixture cannot apply the transport
  // upgrade: WebKit otherwise requests https://localhost from the plain server.
  // Keep every source permission unchanged; only transport is supplied by the fixture.
  return policy.replace(/;\s*upgrade-insecure-requests\s*$/, '');
}

test('built CSP permits the exact manual beacon and local blob reads used by export', async ({
  page,
}) => {
  const policy = builtPolicy();
  const violations: string[] = [];
  await page.exposeFunction('recordCspViolation', (directive: string) =>
    violations.push(directive),
  );
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (event) => {
      void (
        window as unknown as { recordCspViolation: (value: string) => Promise<void> }
      ).recordCspViolation(event.violatedDirective);
    });
  });
  await page.route(beaconUrl, (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      headers: { 'access-control-allow-origin': '*' },
      body: `navigator.sendBeacon('${reportUrl}', 'synthetic-policy-probe');`,
    }),
  );
  await page.route(reportUrl, (route) =>
    route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*' } }),
  );
  await page.route('**/analytics-policy-test', (route) =>
    route.fulfill({
      headers: { 'content-type': 'text/html', 'content-security-policy': policy },
      body: `<!doctype html><script type="module" src="${beaconUrl}"></script>`,
    }),
  );
  const [report] = await Promise.all([
    page.waitForResponse((response) => response.url() === reportUrl),
    page.goto('/analytics-policy-test'),
  ]);
  expect(report.status()).toBe(204);
  expect(report.request().postData()).toBe('synthetic-policy-probe');
  const blobContents = await page.evaluate(async () => {
    const url = URL.createObjectURL(new Blob(['local export image'], { type: 'text/plain' }));
    try {
      return await (await fetch(url)).text();
    } finally {
      URL.revokeObjectURL(url);
    }
  });
  expect(blobContents).toBe('local export image');
  const embeddedContents = await page.evaluate(async () =>
    (await fetch('data:text/plain;base64,bG9jYWwgZXhhbXBsZSBpbWFnZQ==')).text(),
  );
  expect(embeddedContents).toBe('local example image');
  expect(violations).toEqual([]);
});

test('the built app has one manual beacon and edits successfully when analytics is blocked', async ({
  page,
}) => {
  const policy = builtPolicy();
  let blockedRequests = 0;
  await page.route('https://static.cloudflareinsights.com/**', (route) => {
    blockedRequests++;
    return route.abort('blockedbyclient');
  });
  await page.route('https://cloudflareinsights.com/**', (route) => route.abort('blockedbyclient'));
  // Vite preview does not interpret Cloudflare's _headers. Apply the actual
  // built source permissions to HTML; builtPolicy documents the local HTTP exception.
  await page.route('**/*', async (route) => {
    if (route.request().resourceType() !== 'document') return route.fallback();
    const response = await route.fetch();
    await route.fulfill({
      response,
      headers: { ...response.headers(), 'content-security-policy': policy },
    });
  });
  await page.goto('/');
  await expect(page.locator(`script[src="${beaconUrl}"]`)).toHaveCount(1);
  await expect.poll(() => blockedRequests).toBe(1);
  await page
    .getByRole('button', { name: /Kurzfilm/ })
    .first()
    .click();
  await page.locator('#projectName').fill('Local with analytics blocked');
  await page.getByRole('button', { name: 'Zum Editor', exact: true }).click();
  await page.getByRole('button', { name: /Szene hinzufügen/ }).click();
  const title = page.locator('article[id^="scene-"] input').first();
  await title.fill('This content stays in the local editor');
  await expect(title).toHaveValue('This content stays in the local editor');
  await expect(page.locator('header').first().getByRole('status')).toContainText('Gespeichert');
});
