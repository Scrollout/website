import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://scrollout.net',
  integrations: [sitemap()],
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  // never inline scripts: the Content-Security-Policy is script-src 'self'
  vite: { build: { assetsInlineLimit: 0 } },
  markdown: { shikiConfig: { theme: 'github-dark' } },
});
