import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';

const ROUTES = [
  '/',
  '/setup',
  '/editor',
  '/review',
  '/export',
  '/play',
  '/unterstuetzung',
  '/beispiele',
  '/kontakt',
  '/hilfe',
  '/lehrkraefte',
  '/ueber',
  '/datenschutz',
  '/agb',
  '/impressum',
  '/deployment-smoke-unknown-route',
];
const BEACON = 'https://static.cloudflareinsights.com/beacon.min.js';

function requireCheck(condition, message) {
  if (!condition) throw new Error(message);
}

// Node fetch overwrites Sec-Fetch-Mode with "cors". Use an actual navigation
// request so Cloudflare's navigation-only SPA fallback is tested faithfully.
function navigationRequest(url) {
  return new Promise((resolveResponse, reject) => {
    const request = (url.protocol === 'https:' ? httpsRequest : httpRequest)(
      url,
      {
        headers: { 'Cache-Control': 'no-cache', 'Sec-Fetch-Mode': 'navigate', Accept: 'text/html' },
      },
      (response) => {
        const chunks = [];
        response.on('data', (chunk) => chunks.push(chunk));
        response.on('error', reject);
        response.on('end', () =>
          resolveResponse(
            new Response(Buffer.concat(chunks), {
              status: response.statusCode,
              headers: Object.fromEntries(
                Object.entries(response.headers)
                  .filter(([, value]) => value !== undefined)
                  .map(([key, value]) => [key, Array.isArray(value) ? value.join(', ') : value]),
              ),
            }),
          ),
        );
      },
    );
    request.setTimeout(20000, () => request.destroy(new Error('Deployment request timed out.')));
    request.on('error', reject);
    request.end();
  });
}

/** Plain HTTP requests deliberately bypass service-worker caches. No browser data is sent. */
export async function smokeDeployment(baseUrl, { stage = false } = {}) {
  const base = new URL(baseUrl);
  requireCheck(
    base.protocol === 'https:' ||
      (base.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(base.hostname)),
    'Use an HTTPS deployment URL (HTTP allowed only for local fixtures).',
  );
  requireCheck(
    !base.username && !base.password && !base.search && !base.hash && base.pathname === '/',
    'Supply a deployment origin without credentials, path, query or fragment.',
  );
  const checks = [];
  async function get(path) {
    const url = new URL(path, base);
    requireCheck(url.origin === base.origin, `Unexpected external asset: ${path}`);
    const response = await navigationRequest(url);
    requireCheck(
      response.status === 200,
      `${url.pathname}: expected HTTP 200, received ${response.status}.`,
    );
    return response;
  }
  let appHtml;
  for (const route of ROUTES) {
    const response = await get(route);
    const html = await response.text();
    requireCheck(
      /text\/html/i.test(response.headers.get('content-type') ?? ''),
      `${route}: response is not HTML.`,
    );
    requireCheck(/<div\b[^>]*\bid=["']root["']/.test(html), `${route}: missing application root.`);
    if (appHtml === undefined) appHtml = html;
    requireCheck(
      html === appHtml,
      `${route}: direct navigation does not serve the same application entry.`,
    );
    const csp = response.headers.get('content-security-policy') ?? '';
    for (const directive of [
      "default-src 'self'",
      "object-src 'none'",
      "frame-ancestors 'none'",
      "img-src 'self' blob: data:",
    ]) {
      requireCheck(csp.includes(directive), `${route}: CSP missing ${directive}.`);
    }
    const sources = new Map(
      csp.split(';').map((directive) => {
        const [name, ...values] = directive.trim().split(/\s+/);
        return [name, values];
      }),
    );
    requireCheck(
      new Set(sources.get('script-src')).has(BEACON) &&
        new Set(sources.get('connect-src')).has('https://cloudflareinsights.com'),
      `${route}: CSP does not allow the configured hosting analytics.`,
    );
    requireCheck(
      !/script-src[^;]*(?:'unsafe-eval'|'unsafe-inline'|\*)/.test(csp),
      `${route}: script-src is broader than the approved policy.`,
    );
    requireCheck(
      response.headers.get('x-content-type-options') === 'nosniff',
      `${route}: missing nosniff.`,
    );
    requireCheck(
      response.headers.get('referrer-policy') === 'strict-origin-when-cross-origin',
      `${route}: unexpected referrer policy.`,
    );
    requireCheck(
      response.headers.has('permissions-policy'),
      `${route}: missing Permissions-Policy.`,
    );
    requireCheck(
      /(?:no-cache|must-revalidate)/.test(response.headers.get('cache-control') ?? ''),
      `${route}: HTML does not revalidate.`,
    );
    if (base.protocol === 'https:')
      requireCheck(response.headers.has('strict-transport-security'), `${route}: missing HSTS.`);
    if (stage)
      requireCheck(
        /\bnoindex\b/i.test(response.headers.get('x-robots-tag') ?? ''),
        `${route}: Stage must send X-Robots-Tag: noindex.`,
      );
    const scripts = [...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/g)];
    requireCheck(
      scripts.filter((match) => match[1].startsWith('https://static.cloudflareinsights.com/'))
        .length === 1,
      `${route}: expected exactly one Cloudflare analytics script.`,
    );
    const beacon = scripts.find((match) => match[1].startsWith(BEACON));
    requireCheck(
      beacon && /f0fc4764ce34406cbbb88fdf9dc97a57/.test(beacon[0]),
      `${route}: analytics token is missing or unexpected.`,
    );
    checks.push(route);
  }
  const assetPaths = [
    ...new Set(
      [...appHtml.matchAll(/(?:src|href)=["'](\/assets\/[^"']+)["']/g)].map((match) => match[1]),
    ),
  ];
  requireCheck(
    assetPaths.some((path) => path.endsWith('.js')),
    'Application HTML contains no fingerprinted JavaScript asset.',
  );
  for (const path of assetPaths) {
    const response = await get(path);
    requireCheck(
      !/text\/html/.test(response.headers.get('content-type') ?? ''),
      `${path}: asset resolved to SPA fallback.`,
    );
    requireCheck(
      /immutable/.test(response.headers.get('cache-control') ?? ''),
      `${path}: fingerprinted asset is not immutable.`,
    );
    checks.push(path);
    await response.body?.cancel();
  }
  const manifestResponse = await get('/manifest.webmanifest');
  requireCheck(
    !/text\/html/.test(manifestResponse.headers.get('content-type') ?? ''),
    'Manifest resolved to SPA fallback.',
  );
  const manifest = await manifestResponse.json();
  requireCheck(
    manifest.start_url === '/' && manifest.display === 'standalone' && manifest.icons?.length > 0,
    'PWA manifest lacks expected start URL, display or icons.',
  );
  for (const icon of manifest.icons) {
    const response = await get(icon.src);
    requireCheck(
      /^image\//.test(response.headers.get('content-type') ?? ''),
      `${icon.src}: PWA icon is not an image.`,
    );
    await response.body?.cancel();
  }
  const worker = await get('/sw.js');
  requireCheck(
    /(?:javascript|ecmascript)/i.test(worker.headers.get('content-type') ?? ''),
    'Service worker is not JavaScript.',
  );
  requireCheck((await worker.text()).includes('precache'), 'Service worker lacks precaching.');
  return { routes: ROUTES.length, assets: assetPaths.length, stage, origin: base.origin };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const url = args.find((arg) => !arg.startsWith('--'));
  if (!url || args.some((arg) => arg !== url && arg !== '--stage')) {
    console.error('Usage: npm run verify:live -- https://deployment.example [--stage]');
    process.exitCode = 1;
  } else {
    try {
      const result = await smokeDeployment(url, { stage: args.includes('--stage') });
      console.log(
        `Deployment smoke passed: ${result.origin}; ${result.routes} direct routes, ${result.assets} assets, PWA${result.stage ? ', Stage noindex' : ''}.`,
      );
      console.log(
        'This HTTP smoke does not verify beacon payloads, interaction, offline recovery or operator approval.',
      );
    } catch (error) {
      console.error(`Deployment smoke failed: ${error.message}`);
      process.exitCode = 1;
    }
  }
}
