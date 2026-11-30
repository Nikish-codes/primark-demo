// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import markdoc from '@astrojs/markdoc';
import keystatic from '@keystatic/astro';

// The Keystatic editor runs on demand, so it is only switched on while developing.
// The published demo is fully static: plain HTML, CSS, images and a little JavaScript.
const editing = process.argv.includes('dev');

export default defineConfig({
  // PAGES_SITE / PAGES_BASE are set only by scripts/build-pages.mjs, for the GitHub Pages copy.
  site: process.env.PAGES_SITE || 'https://primark-demo.pages.dev',
  base: process.env.PAGES_BASE || '/',
  integrations: [react(), markdoc(), ...(editing ? [keystatic()] : [])],
  prefetch: { prefetchAll: true, defaultStrategy: 'viewport' },
  image: {
    // Image sizes generated for every responsive picture.
    breakpoints: [480, 768, 1080, 1440, 1920, 2560],
  },
  build: { inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
  // Let the local server answer through a Cloudflare quick tunnel (random *.trycloudflare.com address).
  server: { allowedHosts: ['.trycloudflare.com'] },
});
