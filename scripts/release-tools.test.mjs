import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { verifyCreator } from './verify-creator.mjs';
import { smokeDeployment } from './smoke-deployment.mjs';

test('Creator lock detects local edits and rejects escaping targets', async () => {
  const root = await mkdtemp(join(tmpdir(), 'creator-check-'));
  try {
    const source = 'export const reference = true;\n';
    await writeFile(join(root, 'component.ts'), source);
    const lock = {
      version: 1,
      commit: 'a'.repeat(40),
      files: { 'component.ts': createHash('sha256').update(source).digest('hex') },
    };
    await writeFile(join(root, 'creator-source.lock.json'), JSON.stringify(lock));
    assert.equal((await verifyCreator(root)).files, 1);
    await writeFile(join(root, 'component.ts'), 'local mutation');
    await assert.rejects(verifyCreator(root), /Creator source changed: component.ts/);
    lock.files = { '/etc/hosts': '0'.repeat(64) };
    await writeFile(join(root, 'creator-source.lock.json'), JSON.stringify(lock));
    await assert.rejects(verifyCreator(root), /Invalid Creator lock entry/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

const html =
  '<html><div id="root"></div><script type="module" src="/assets/main-123.js"></script><script src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon=\'{"token":"f0fc4764ce34406cbbb88fdf9dc97a57"}\'></script></html>';
const secureHeaders = {
  'Content-Type': 'text/html',
  'Content-Security-Policy':
    "default-src 'self'; object-src 'none'; frame-ancestors 'none'; img-src 'self' blob: data:; script-src 'self' https://static.cloudflareinsights.com/beacon.min.js; connect-src https://cloudflareinsights.com",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=()',
  'Cache-Control': 'public, max-age=0, must-revalidate',
  'X-Robots-Tag': 'noindex',
};

test('HTTP smoke rejects routing, duplicate beacon and Stage indexing regressions', async () => {
  let regression = '';
  const server = createServer((request, response) => {
    if (request.headers['sec-fetch-mode'] !== 'navigate') {
      response.writeHead(400).end('Navigation header required');
      return;
    }
    if (request.url === '/assets/main-123.js') {
      response.writeHead(200, {
        'Content-Type': 'text/javascript',
        'Cache-Control': 'public, max-age=31536000, immutable',
      });
      response.end('export {};');
    } else if (request.url === '/manifest.webmanifest') {
      response.writeHead(200, { 'Content-Type': 'application/manifest+json' });
      response.end(
        JSON.stringify({ start_url: '/', display: 'standalone', icons: [{ src: '/icon.png' }] }),
      );
    } else if (request.url === '/icon.png') {
      response.writeHead(200, { 'Content-Type': 'image/png' });
      response.end('fixture');
    } else if (request.url === '/sw.js') {
      response.writeHead(200, { 'Content-Type': 'text/javascript' });
      response.end('/* precache fixture */');
    } else if (regression === 'route' && request.url === '/deployment-smoke-unknown-route') {
      response.writeHead(404);
      response.end('Not found');
    } else {
      const headers = { ...secureHeaders };
      if (regression === 'index') delete headers['X-Robots-Tag'];
      if (regression === 'csp-host') {
        headers['Content-Security-Policy'] = headers['Content-Security-Policy'].replace(
          'https://cloudflareinsights.com', 'https://cloudflareinsights.com.attacker.invalid',
        );
      }
      response.writeHead(200, headers);
      response.end(
        html +
          (regression === 'beacon'
            ? '<script src="https://static.cloudflareinsights.com/beacon.min.js"></script>'
            : ''),
      );
    }
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const url = `http://127.0.0.1:${server.address().port}`;
  try {
    assert.equal((await smokeDeployment(url, { stage: true })).routes, 16);
    regression = 'route';
    await assert.rejects(
      smokeDeployment(url, { stage: true }),
      /deployment-smoke-unknown-route: expected HTTP 200, received 404/,
    );
    regression = 'beacon';
    await assert.rejects(
      smokeDeployment(url, { stage: true }),
      /exactly one Cloudflare analytics script/,
    );
    regression = 'csp-host';
    await assert.rejects(smokeDeployment(url, { stage: true }), /CSP does not allow/);
    regression = 'index';
    await assert.rejects(smokeDeployment(url, { stage: true }), /Stage must send X-Robots-Tag/);
  } finally {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }
});
