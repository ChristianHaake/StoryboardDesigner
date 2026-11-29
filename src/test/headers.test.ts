/// <reference types="node" />
// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { webcrypto } from 'node:crypto';
import headers from '../../public/_headers?raw';
import html from '../../index.html?raw';

describe('production headers', () => {
  it('pins the actual inline theme script in the CSP', async () => {
    const script = new DOMParser()
      .parseFromString(html, 'text/html')
      .querySelector('script:not([src])')?.textContent;
    expect(script).toBeDefined();
    const digest = await webcrypto.subtle.digest('SHA-256', new TextEncoder().encode(script));
    const hash = btoa(String.fromCharCode(...new Uint8Array(digest)));
    expect(headers).toContain(`script-src 'self' 'sha256-${hash}'`);
  });

  it('sets the essential security headers on every route', () => {
    for (const name of [
      'Content-Security-Policy',
      'Cross-Origin-Opener-Policy',
      'Cross-Origin-Resource-Policy',
      'Permissions-Policy',
      'Referrer-Policy',
      'Strict-Transport-Security',
      'X-Content-Type-Options',
    ]) {
      expect(headers).toMatch(new RegExp(`^  ${name}:`, 'm'));
    }
  });

  it('allows only the configured Cloudflare analytics script and beacon endpoint', () => {
    expect(
      html.match(/src="https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js"/g),
    ).toHaveLength(1);
    expect(html).toContain('data-cf-beacon=\'{"token": "f0fc4764ce34406cbbb88fdf9dc97a57"}\'');
    expect(headers).toContain("script-src 'self' 'sha256-");
    expect(headers).toContain('https://static.cloudflareinsights.com/beacon.min.js');
    expect(headers).toContain("connect-src 'self' blob: data: https://cloudflareinsights.com;");
  });
});
