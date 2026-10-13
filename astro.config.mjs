import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://scrollout.net',
  // BitDefender is reachable but not listed: out of the menu, the sitemap and search results
  integrations: [sitemap({ filter: (page) => !page.includes('/deploy/bitdefender') })],
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  // never inline scripts: the Content-Security-Policy is script-src 'self'
  vite: { build: { assetsInlineLimit: 0 } },
  markdown: { shikiConfig: { theme: 'github-dark' } },
});
