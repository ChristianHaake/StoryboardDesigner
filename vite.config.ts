/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      // Bundled example illustrations must also be available offline.
      workbox: { globPatterns: ['**/*.{js,css,html,png,svg,ico,webmanifest}'] },
      includeAssets: [
        'pwa-192x192.png',
        'pwa-512x512.png',
        'apple-touch-icon.png',
        'favicon.ico',
        'og-preview.png',
      ],
      manifest: {
        id: '/',
        name: 'Storyboard-Creator',
        short_name: 'Storyboard',
        description: 'Planen · Gestalten · Drucken',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        lang: 'de',
        background_color: '#f4f2ef',
        theme_color: '#f4f2ef',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ],
  test: {
    // i18next mit Default-Deutsch initialisieren, damit i18n.t() in Tests echte Strings liefert.
    setupFiles: ['./src/test/setup-i18n.ts'],
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      '**/dist-recovery/**',
      '**/.claude/worktrees/**',
      'tests/e2e/**',
      'tests/ci-diagnostics/**',
      'tests/domain-isolation.test.ts',
      'scripts/**',
    ],
  },
});
