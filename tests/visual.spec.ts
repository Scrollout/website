import { expect, test } from '@playwright/test';

// Findings of the visual review (#42). Reduced motion keeps software-rendered WebKit fast.
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

for (const theme of ['dark', 'light']) {
  test.describe(`visual ${theme}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem('theme', t), theme);
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      await page.evaluate(() => document.fonts.ready);
    });

    // A full-page capture is what exposed content-visibility:auto sections as blank: render them all at once.
    test('every home section paints in a full-page capture, not only after scrolling to it', async ({ page }) => {
      test.slow();
      const rects = await page.evaluate(() =>
        ['.split', '#features', '#requirements', '#donate'].map((sel) => {
          const b = document.querySelector(sel)!.getBoundingClientRect();
          return { sel, x: b.left + scrollX, y: b.top + scrollY, w: b.width, h: b.height };
        }),
      );
      const cv = await page.$$eval('section.block', (els) => els.map((e) => getComputedStyle(e).contentVisibility));
      expect(cv.filter((v) => v === 'auto'), 'sections must not skip painting').toEqual([]);
      const png = (await page.screenshot({ fullPage: true, scale: 'css' })).toString('base64');
      const spread = await page.evaluate(
        async ({ png, rects }) => {
          const img = await createImageBitmap(new Blob([Uint8Array.from(atob(png), (ch) => ch.charCodeAt(0))], { type: 'image/png' }));
          const c = document.createElement('canvas');
          c.width = img.width;
          c.height = img.height;
          const g = c.getContext('2d')!;
          g.drawImage(img, 0, 0);
          return rects.map((r) => {
            const d = g.getImageData(Math.round(r.x), Math.round(r.y), Math.round(r.w), Math.min(Math.round(r.h), 400)).data;
            let sum = 0, sq = 0, n = 0;
            for (let i = 0; i < d.length; i += 4) {
              const l = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
              sum += l; sq += l * l; n++;
            }
            return { sel: r.sel, sd: Math.sqrt(sq / n - (sum / n) ** 2) };
          });
        },
        { png, rects },
      );
      for (const s of spread) expect(s.sd, `${s.sel} is blank in the capture`).toBeGreaterThan(5);
    });

    test('Independently tested and Most features are visible when scrolled to', async ({ page }) => {
      for (const [sel, text] of [['.split', 'Independently tested'], ['#features', 'Most features']] as const) {
        const el = page.locator(sel);
        const heading = el.getByText(text, { exact: false }).first();
        await heading.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
        await expect(heading).toBeVisible();
        const b = (await heading.boundingBox())!;
        const vp = page.viewportSize()!;
        expect(b.width).toBeGreaterThan(0);
        expect(b.y + b.height).toBeGreaterThan(0);
        expect(b.y).toBeLessThan(vp.height);
        expect(b.x + b.width).toBeLessThanOrEqual(vp.width);
        const full = (await el.boundingBox())!;
        expect(full.width, `${sel} is full width`).toBeGreaterThan(Math.min(vp.width * 0.8, 900));
      }
    });

    test('flat surfaces: no gradients, neutral secondary buttons, footer has its space', async ({ page }) => {
      const r = await page.evaluate(() => {
        const cs = (el: Element, p?: string) => getComputedStyle(el, p);
        const grads = ['body', '.card', '.stats', '.split', '.feature-group'].flatMap((s) => {
          const el = document.querySelector(s)!;
          return [s, ...['::before', '::after'].map((p) => s + p)].filter((_, i) => {
            const st = i === 0 ? cs(el) : cs(el, i === 1 ? '::before' : '::after');
            return st.backgroundImage.includes('gradient');
          });
        });
        const accent = cs(document.querySelector('.btn:not(.secondary)')!).backgroundColor;
        const sec = [...document.querySelectorAll('.btn.secondary')].map((b) => cs(b).color + '|' + cs(b).borderColor);
        return { grads, accent, sec, orbs: document.querySelectorAll('.orb').length, footer: document.querySelector('.site-footer p')!.textContent };
      });
      expect(r.grads).toEqual([]);
      expect(r.orbs).toBe(0);
      for (const s of r.sec) expect(s.split('|').some((c) => c === r.accent)).toBe(false);
      expect(r.footer).toContain('Built on open source tools');
    });
  });
}

test('mobile-safe doc content: tables scroll, code scrolls, thumbnails share one aspect ratio', async ({ page }) => {
  await page.goto('/deploy/install');
  const r = await page.evaluate(() => {
    const t = document.querySelector('.prose table')!;
    const pre = document.querySelector('.prose pre')!;
    return { tov: getComputedStyle(t).overflowX, pov: getComputedStyle(pre).overflowX, over: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  });
  expect(r.tov).toBe('auto');
  expect(r.pov).toBe('auto');
  expect(r.over).toBeLessThanOrEqual(0);
  await page.goto('/screenshots');
  const ratios = await page.$$eval('.gallery img', (is) => is.map((i) => Math.round((i.getBoundingClientRect().width / i.getBoundingClientRect().height) * 100)));
  expect(new Set(ratios).size).toBe(1);
});
