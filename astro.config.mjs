// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Utility / private pages that must never appear in the sitemap.
const EXCLUDED = /\/(clients|clients-login|thanks|404)\/?$/;

// https://astro.build/config
export default defineConfig({
  output: 'static',
  site: 'https://www.moodwalkrs.com',
  trailingSlash: 'ignore',
  integrations: [
    sitemap({
      changefreq: 'weekly',
      priority: 0.7,
      lastmod: new Date(),
      filter: (page) => !EXCLUDED.test(page),
    }),
  ],
  build: {
    assets: '_assets',
  },
  vite: {
    build: {
      // Never inline scripts into HTML → allows a strict Content-Security-Policy
      // (script-src 'self', no 'unsafe-inline').
      assetsInlineLimit: 0,
    },
    css: {
      devSourcemap: true,
    },
  },
});
