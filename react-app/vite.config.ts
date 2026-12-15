/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const DEFAULT_HN_API_URL = 'https://node-hnapi.herokuapp.com';
const DEFAULT_HN_USER_API_URL = 'https://api.hnpwa.com/v0';

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const apiOrigins = [
    new URL(env.VITE_HN_API_URL || DEFAULT_HN_API_URL).origin,
    new URL(env.VITE_HN_USER_API_URL || DEFAULT_HN_USER_API_URL).origin,
  ];
  const apiUrlPattern = new RegExp(`^(${[...new Set(apiOrigins)].map(escapeRegExp).join('|')})/`);

  return {
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        // globPatterns already precaches everything in public/; letting the plugin add the manifest
        // icons again creates duplicate precache entries, which makes Workbox abort precaching.
        includeManifestIcons: false,
        manifest: {
          name: 'React HN',
          short_name: 'React HN',
          icons: [144, 192, 256, 512].map((size) => ({
            src: `assets/icons/android-chrome-${size}x${size}.png`,
            sizes: `${size}x${size}`,
            type: 'image/png',
          })),
          theme_color: '#b92b27',
          background_color: '#ffffff',
          display: 'standalone',
          orientation: 'portrait',
          start_url: './?utm_source=web_app_manifest',
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,xml,webmanifest}'],
          navigateFallback: '/index.html',
          runtimeCaching: [
            {
              urlPattern: apiUrlPattern,
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'hn-api',
                expiration: { maxEntries: 300, maxAgeSeconds: 7 * 24 * 60 * 60 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
          ],
        },
      }),
    ],
    css: {
      preprocessorOptions: {
        scss: {
          api: 'modern-compiler',
          silenceDeprecations: ['import', 'global-builtin', 'slash-div', 'color-functions'],
        },
      },
    },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: ['./src/test/setupTests.ts'],
      include: ['src/**/*.test.{ts,tsx}'],
      css: false,
      restoreMocks: true,
      coverage: {
        include: ['src/**/*.{ts,tsx}'],
        exclude: ['src/test/**', 'src/**/*.test.{ts,tsx}', 'src/main.tsx', 'src/vite-env.d.ts'],
      },
    },
  };
});
