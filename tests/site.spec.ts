import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { blurOn, withoutBlur } from './no-blur';
import { pages } from './pages';
import { formsEnabled } from '../src/data/contact';

// Reduced motion: no transitions, no drifting orbs behind the blurred panels. Software-rendered WebKit under the
// CPU cap otherwise drops to 2-5 fps, which stalls transitions (opacity checks) and slows every click.
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

const shots = (project: string) => project === 'desktop' || project === 'mobile';

for (const path of pages) {
  test.describe(path, () => {
    test('renders cleanly', async ({ page, baseURL }, info) => {
      test.setTimeout(60_000);
      const errors: string[] = [];
      const failed: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      page.on('response', (r) => r.url().startsWith(baseURL!) && r.status() >= 400 && failed.push(`${r.status()} ${r.url()}`));

      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator('h1').first()).toBeVisible();
      await expect(page).toHaveTitle(/Scrollout/);

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, 'horizontal overflow (px)').toBeLessThanOrEqual(0);
      expect(errors, 'console errors').toEqual([]);
      expect(failed, 'failed requests').toEqual([]);

      if (shots(info.project.name)) {
        const slug = path === '/' ? 'home' : path.slice(1).replace(/\//g, '-');
        await page.screenshot({ path: `screenshots/${info.project.name}/dark/${slug}.png`, fullPage: true });
      }
    });

    test('works with and without trailing slash', async ({ request }) => {
      for (const url of [path, path === '/' ? '/' : `${path}/`]) {
        const res = await request.get(url);
        expect(res.status(), url).toBe(200);
      }
    });

    test('images load and in-page anchors exist', async ({ page }) => {
      test.setTimeout(60_000);
      await page.goto(path);
      await page.evaluate(() => Promise.all([...document.images].map((i) => (i.loading === 'lazy' ? (i.loading = 'eager') : 0, i.decode().catch(() => {})))));
      const broken = await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src));
      expect(broken, 'broken images').toEqual([]);
      const dead = await page.evaluate(() =>
        [...document.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute('href')!).filter((h) => h.length > 1 && !document.querySelector(h)),
      );
      expect(dead, 'dead anchors').toEqual([]);
    });

    test('has no serious accessibility violations', async ({ page }, info) => {
      test.skip(info.project.name !== 'desktop', 'axe runs once, on Chromium desktop');
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
      const bad = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(bad.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
    });
  });
}

test('every internal link found by crawling resolves', async ({ page, request, baseURL }) => {
  test.setTimeout(120_000); // visits every page in turn; slow engines under load need headroom
  const seen = new Set<string>();
  const queue = ['/'];
  const bad: string[] = [];
  while (queue.length) {
    const path = queue.shift()!;
    if (seen.has(path)) continue;
    seen.add(path);
    const res = await request.get(path);
    if (res.status() !== 200) { bad.push(`${res.status()} ${path}`); continue; }
    if (!(res.headers()['content-type'] ?? '').includes('html')) continue;
    await page.goto(path);
    const hrefs = await page.$$eval('a[href]', (as) => as.map((a) => (a as HTMLAnchorElement).href));
    for (const h of hrefs) {
      const u = new URL(h);
      if (u.origin === new URL(baseURL!).origin) queue.push(u.pathname.replace(/(.)\/$/, '$1'));
    }
  }
  expect(bad, 'broken internal links').toEqual([]);
  expect(seen.size, 'pages reached by crawling').toBeGreaterThanOrEqual(pages.length - 1); // BitDefender is hidden from the menu on purpose
});

test('sitemap lists only live pages', async ({ request, baseURL }) => {
  const index = await (await request.get('/sitemap-index.xml')).text();
  const smPath = new URL(index.match(/<loc>([^<]+)<\/loc>/)![1]).pathname;
  const xml = await (await request.get(smPath)).text();
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  expect(locs.length).toBeGreaterThanOrEqual(pages.length - 1); // BitDefender is left out on purpose
  for (const p of locs) expect((await request.get(p)).status(), p).toBe(200);
  expect(baseURL).toBeTruthy();
});

test('BitDefender is unlisted and /deploy redirects', async ({ request }) => {
  const xml = await (await request.get('/sitemap-0.xml')).text();
  expect(xml, 'sitemap').not.toContain('bitdefender');
  const bd = await request.get('/deploy/bitdefender');
  expect(bd.status()).toBe(200);
  expect(bd.headers()['x-robots-tag']).toContain('noindex');
  const r = await request.get('/deploy', { maxRedirects: 0 });
  expect(r.status()).toBe(301);
  expect(r.headers()['location']).toContain('/deploy/install');
  const rbl = await request.get('/rbl', { maxRedirects: 0 });
  expect(rbl.status()).toBe(301);
  expect(rbl.headers()['location']).toContain('/reputation');
});

test('unknown URL returns the 404 page', async ({ page }) => {
  const res = await page.goto('/no-such-page');
  expect(res?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('Page not found');
});

test('chapter strip opens once while scrolling slowly past the first heading, no open/close flicker', async ({ page }) => {
  await page.goto('/deploy/install');
  const y0 = await page.locator('main h2').first().evaluate((e) => Math.max(0, e.getBoundingClientRect().top + scrollY - 160));
  await page.evaluate((y) => scrollTo({ top: Math.max(0, y - 200), behavior: 'instant' }), y0);
  const changes = await page.evaluate(async (y) => {
    const header = document.querySelector('.site-header')!;
    const h2y = () => document.querySelector('main h2')!.getBoundingClientRect().top + scrollY;
    const before = h2y();
    let n = 0;
    new MutationObserver((m) => (n += m.filter((r) => r.attributeName === 'data-chapter').length)).observe(header, { attributes: true });
    for (let top = y - 200; top <= y + 300; top += 3) {
      scrollTo({ top, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 40));
    }
    await new Promise((r) => setTimeout(r, 300));
    return { n, open: header.hasAttribute('data-chapter'), shift: h2y() - before };
  }, y0);
  expect(changes.open).toBe(true);
  expect(changes.shift, 'opening the strip must not move the page').toBeCloseTo(0, 2);
  expect(changes.n, 'data-chapter changes').toBeLessThanOrEqual(1);
});

test('keyboard: skip link first, focus is visible', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip')).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  const outline = await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle);
  expect(outline).not.toBe('none');
});

test('light theme toggle persists and has mica surfaces', async ({ page, browserName }, info) => {
  test.slow(); // every click waits for painted frames; software-rendered WebKit takes ~2 s per click, far more with 9 scopes running
  test.fixme(browserName === 'webkit', 'software-rendered WebKit in CI stalls on frames (hung 1 run in 3 even without blur), real WebKit has a GPU: #51');
  await withoutBlur(page);
  await page.goto('/');
  await page.locator('#theme').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await blurOn(page); // the blur is part of what this spec asserts
  const card = page.locator('.card').first();
  const supported = await page.evaluate(() => CSS.supports('backdrop-filter', 'blur(1px)') || CSS.supports('-webkit-backdrop-filter', 'blur(1px)'));
  test.info().annotations.push({ type: 'backdrop-filter supported', description: `${browserName}: ${supported}` });
  if (supported) {
    const blur = await card.evaluate((el) => getComputedStyle(el).backdropFilter || getComputedStyle(el).getPropertyValue('-webkit-backdrop-filter'));
    expect(blur, `${browserName} backdrop-filter`).toContain('blur');
  }
  if (shots(info.project.name)) await page.screenshot({ path: `screenshots/${info.project.name}/light/home.png`, fullPage: true });
});

test('copy button on code blocks', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'clipboard permissions are Chromium-only');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/deploy/install');
  await page.locator('pre .copy').first().click();
  await expect(page.locator('pre .copy').first()).toHaveText('Copied');
});

test('no contact email is published and /support is gone', async ({ request }) => {
  for (const path of pages) {
    const html = await (await request.get(path)).text();
    expect(html, `${path} exposes an email address`).not.toMatch(/gologan@|mailto:/i);
  }
  expect((await request.get('/support')).status()).toBe(404);
});

for (const [path, field, to] of [
  ['/safe-senders', 'Domain', 'marius.gologan+safe-senders@gmail.com'],
  ['/reputation', 'Value', 'marius.gologan+reputation@gmail.com'],
] as const) {
  test(`request form on ${path}: usable, labelled, builds the message`, async ({ page }) => {
    test.skip(!formsEnabled, 'request forms are disabled (src/data/contact.ts)');
    test.setTimeout(90_000); // includes the form's 3 s minimum-time gate; slow engines under load need headroom
    await page.goto(path);
    const form = page.locator('form.mail-form');
    await expect(form).toBeVisible();
    await expect(page.locator('form.mail-form label')).not.toHaveCount(0);
    expect(Buffer.from((await form.getAttribute('data-to'))!, 'base64').toString(), 'recipient').toBe(to);
    expect(await page.content(), 'recipient must not be in the page as text').not.toContain('gologan');
    await form.locator(`[name="${field}"]`).fill('example.com');
    await form.locator('input[required]:not([name="' + field + '"]):not([type=email])').evaluateAll((els) => els.forEach((e) => ((e as HTMLInputElement).value = 'x')));
    await form.locator('textarea[required]').evaluateAll((els) => els.forEach((e) => ((e as HTMLTextAreaElement).value = 'x')));
    await form.evaluate((f: HTMLFormElement) => f.dispatchEvent(new Event('submit', { cancelable: true })));
    await expect(form.locator('.form-status'), 'script-made submit is refused').toContainText('press the button again');
    await expect(form.locator('.fallback textarea')).toHaveValue('');
    await page.waitForTimeout(3200);
    await form.locator('button[type=submit]').click();
    await expect(form.locator('.form-status')).toContainText('Opening');
    await expect(form.locator('.fallback textarea')).toHaveValue(new RegExp(`${field}: example.com`));
  });
}

test('request forms are hidden while disabled', async ({ page }) => {
  test.skip(formsEnabled, 'request forms are enabled');
  for (const path of ['/safe-senders', '/reputation']) {
    await page.goto(path);
    await expect(page.locator('form.mail-form')).toHaveCount(0);
  }
});

test('request form honeypot: a filled hidden field does nothing', async ({ page }) => {
  test.skip(!formsEnabled, 'request forms are disabled (src/data/contact.ts)');
  await page.goto('/safe-senders');
  const form = page.locator('form.mail-form');
  await form.locator('input[name=website]').evaluate((e: HTMLInputElement) => (e.value = 'http://spam'));
  await form.locator('input[name=Domain]').fill('x.com');
  await page.waitForTimeout(3200);
  await form.evaluate((f: HTMLFormElement) => f.dispatchEvent(new Event('submit', { cancelable: true })));
  await expect(form.locator('.fallback textarea')).toHaveValue('');
});

test('home page has the stats-map link and the OpenVZ note; LiteDLP is marked discontinued', async ({ request }) => {
  const home = await (await request.get('/')).text();
  expect(home).toContain('https://sourceforge.net/projects/scrollout/files/stats/map?dates=');
  expect(home).toContain('OpenVZ is not supported');
  expect(await (await request.get('/deploy/configure')).text()).toContain('DISCONTINUED');
});

test('reputation page has no dead .cf links and no SpamAssassin files block', async ({ request }) => {
  const html = await (await request.get('/reputation')).text();
  expect(html).not.toMatch(/href="[^"]*\.cf"/);
  expect(html).not.toMatch(/SpamAssassin files|_scrolloutf1_/);
});
