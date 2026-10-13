import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://scrollout.net',
  // BitDefender is reachable but not listed: out of the menu, the sitemap and search results
  integrations: [sitemap({ filter: (page) => !page.includes('/deploy/bitdefender') })],
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  // never inline scripts: the Content-Security-Policy is script-src 'self'
  // cssTarget makes the minifier add -webkit-backdrop-filter (Safari < 18 only knows the prefixed form); otherwise it drops it
  vite: { build: { assetsInlineLimit: 0, cssTarget: ['safari15', 'chrome100', 'firefox100'] } },
  markdown: { shikiConfig: { theme: 'github-dark' } },
});
