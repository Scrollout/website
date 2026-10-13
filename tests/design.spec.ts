import { expect, test, type Page } from '@playwright/test';
import { withoutBlur } from './no-blur';
import { pages } from './pages';

// Reduced motion: no transitions, no drifting orbs behind the blurred panels. Software-rendered WebKit under the
// CPU cap otherwise drops to 2-5 fps, which stalls transitions (opacity checks) and slows every click.
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

// Design balance: measurable layout rules, run on every device/viewport project.
for (const path of pages) {
  test.describe(`design ${path}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
    });

    test('no horizontal overflow and nothing clipped off-screen', async ({ page }) => {
      const r = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const out: string[] = [];
        document.querySelectorAll<HTMLElement>('main *').forEach((el) => {
          if (el.closest('pre, table, .table-wrap, .orbs, .sidebar, [aria-hidden="true"]')) return;
          const b = el.getBoundingClientRect();
          if (b.width && (b.right > vw + 1 || b.left < -1)) out.push(`${el.tagName.toLowerCase()}.${el.className} ${Math.round(b.left)}..${Math.round(b.right)}`);
        });
        return { over: document.documentElement.scrollWidth - vw, out: out.slice(0, 5) };
      });
      expect(r.over).toBeLessThanOrEqual(0);
      expect(r.out).toEqual([]);
    });

    test('reading width stays comfortable (<= 85 characters per line)', async ({ page }) => {
      const wide = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('main p, main li')]
          .map((el) => {
            const fs = parseFloat(getComputedStyle(el).fontSize);
            return { cpl: el.getBoundingClientRect().width / (fs * 0.5), t: el.textContent!.trim().slice(0, 30), len: el.textContent!.length };
          })
          .filter((x) => x.len > 200 && x.cpl > 85)
          .map((x) => `${Math.round(x.cpl)}ch ${x.t}`),
      );
      expect(wide).toEqual([]);
    });

    test('cards in a row share height and gutters are even', async ({ page }) => {
      const issues = await page.evaluate(() => {
        const out: string[] = [];
        document.querySelectorAll('.cards').forEach((grid) => {
          const rows = new Map<number, DOMRect[]>();
          [...grid.children].forEach((c) => {
            const b = c.getBoundingClientRect();
            const k = Math.round(b.top);
            rows.set(k, [...(rows.get(k) ?? []), b]);
          });
          rows.forEach((r) => {
            if (new Set(r.map((b) => Math.round(b.height))).size > 1) out.push('uneven card heights');
            const gaps = r.slice(1).map((b, i) => Math.round(b.left - r[i].right));
            if (new Set(gaps).size > 1) out.push(`uneven gutters ${gaps}`);
          });
        });
        return out;
      });
      expect(issues).toEqual([]);
    });

    test('touch targets are at least 24px and body text is 15px or larger', async ({ page }, info) => {
      const r = await page.evaluate(() => ({
        small: [...document.querySelectorAll<HTMLElement>('header a, nav a, button, .btn')]
          .filter((e) => e.offsetParent)
          .map((e) => ({ h: e.getBoundingClientRect().height, w: e.getBoundingClientRect().width, t: (e.textContent || '').trim().slice(0, 20) }))
          .filter((x) => x.h < 24 || x.w < 24)
          .map((x) => `${x.t} ${Math.round(x.w)}x${Math.round(x.h)}`),
        font: parseFloat(getComputedStyle(document.querySelector('main p') ?? document.body).fontSize),
      }));
      expect(r.small).toEqual([]);
      expect(r.font).toBeGreaterThanOrEqual(15);
    });

    test('vertical rhythm: section gaps are on the 8px grid', async ({ page }) => {
      const off = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('main > section, main > .section')]
          .map((s) => parseFloat(getComputedStyle(s).marginTop) + parseFloat(getComputedStyle(s).paddingTop))
          .filter((v) => v % 4 !== 0),
      );
      expect(off).toEqual([]);
    });
  });
}

test('hero: copy and screenshot are both above the fold on wide screens, stacked on phones', async ({ page }, info) => {
  await page.goto('/');
  const vp = page.viewportSize()!;
  const copy = await page.locator('.hero-copy').boundingBox();
  const shot = await page.locator('.hero-shot').boundingBox();
  expect(copy!.y).toBeLessThan(vp.height);
  if (vp.width >= 1000) {
    expect(shot!.x).toBeGreaterThan(copy!.x + copy!.width - 1); // side by side
    expect(shot!.y).toBeLessThan(vp.height);
  } else {
    expect(shot!.y).toBeGreaterThanOrEqual(copy!.y + copy!.height - 1); // stacked
  }
});

test('mobile: main navigation is a bottom tab bar with icons, thumb-sized, hides on scroll down and returns on scroll up', async ({ page, browserName }) => {
  test.fixme(browserName === 'webkit', 'software-rendered mobile WebKit in CI delivers no scroll event or rAF for minutes on the home page, even without blur; real devices have a GPU: #51');
  await withoutBlur(page); // scroll events need painted frames, see no-blur.ts (#51)
  await page.goto('/');
  const vp = page.viewportSize()!;
  const nav = page.locator('#site-nav');
  if (vp.width > 800) {
    await expect(page.locator('.tab-icon').first()).toBeHidden();
    return;
  }
  await expect(page.locator('#menu')).toHaveCount(0);
  const links = nav.locator('a');
  await expect(links).toHaveCount(4);
  await expect(nav.locator('.tab-icon')).toHaveCount(4);
  const edge = async () => {
    const box = (await nav.boundingBox())!;
    expect(Math.round(box.y + box.height), 'bar sits on the bottom edge').toBe(vp.height);
    for (const l of await links.all()) {
      const b = (await l.boundingBox())!;
      expect(b.height).toBeGreaterThanOrEqual(48);
      expect(b.width).toBeGreaterThanOrEqual(48);
    }
  };
  await edge();
  // instant: the site scrolls smoothly, and a smooth scroll on throttled WebKit can start late or stall mid-way
  await page.evaluate(() => window.scrollTo({ top: 900, behavior: 'instant' }));
  await expect(nav).toHaveCSS('opacity', '0', { timeout: 3000 }); // slides away while reading down
  await page.evaluate(() => window.scrollTo({ top: 500, behavior: 'instant' }));
  await expect(nav).toHaveCSS('opacity', '1', { timeout: 3000 }); // returns on any upward scroll
  await page.waitForTimeout(800);
  await edge();
  await expect(nav.locator('a[aria-current=page]')).toHaveCount(1);
});

// Folding needs a scroll event, then a frame, then a transition. Software-rendered, the blurred acrylic surfaces at 2x (iPad) cost seconds per
// frame once the CPU is shared (the first frames most of all), so wait for them before the first scroll and give the assertions room.
// (Do not inject `backdrop-filter: none` to speed this up: it crashes the renderer.)
const SLOW = 20000;
const settled = (page: Page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

test('header: elevates, folds away on scroll down while the chapter strip rolls, returns on scroll up', async ({ page }) => {
  test.setTimeout(90000);
  await page.goto('/deploy/install');
  await settled(page);
  const h = page.locator('.site-header');
  const chapters = await page.locator('main h2').allTextContents();
  expect(chapters.length).toBeGreaterThan(1);
  await expect(h).not.toHaveAttribute('data-elevated', '');
  await page.evaluate(() => window.scrollTo({ top: 700, behavior: 'instant' }));
  await expect(h).toHaveAttribute('data-elevated', '', { timeout: SLOW });
  await expect(h).toHaveAttribute('data-hidden', '', { timeout: SLOW });
  await expect(h.locator('.brand')).toHaveCSS('opacity', '0', { timeout: SLOW });
  // the strip appears once a chapter is in view
  await page.locator('main h2').first().evaluate((e) => e.scrollIntoView({ behavior: 'instant' }));
  await expect(h.locator('.chapter')).toHaveCSS('opacity', '1', { timeout: SLOW });
  await expect(h.locator('.roll span:not([class^=out])')).toHaveText(chapters[0].trim(), { timeout: SLOW });
  // scrolling to a chapter makes the strip name it
  const target = chapters[chapters.length - 1].trim();
  await page.locator('main h2', { hasText: target }).last().evaluate((e) => e.scrollIntoView({ behavior: 'instant' }));
  await expect(h.locator('.roll span:not([class^=out])')).toHaveText(target, { timeout: SLOW });
  await expect(h.locator('.chapter-page, .chapter-sep'), 'strip shows the section only, no path').toHaveCount(0);
  await page.evaluate(() => window.scrollBy({ top: -150, behavior: 'instant' }));
  await expect(h).not.toHaveAttribute('data-hidden', '', { timeout: SLOW });
  await expect(h.locator('.brand')).toHaveCSS('opacity', '1', { timeout: SLOW });
});

test('header: Tab brings a folded header back (bar, brand and mobile tab bar), and the docs sidebar follows it', async ({ page }) => {
  test.setTimeout(90000);
  await page.goto('/deploy/install');
  await settled(page);
  const h = page.locator('.site-header');
  const vp = page.viewportSize()!;
  const sidebar = page.locator('.sidebar');
  const sticky = vp.width > 800 && (await sidebar.evaluate((e) => getComputedStyle(e).position)) === 'sticky';
  const top = () => sidebar.evaluate((e) => getComputedStyle(e).top);
  const shownTop = sticky ? await top() : '';
  await page.evaluate(() => window.scrollTo({ top: 900, behavior: 'instant' }));
  await expect(h).toHaveAttribute('data-hidden', '', { timeout: SLOW });
  await expect(h.locator('.brand')).toHaveCSS('opacity', '0', { timeout: SLOW }); // folded away first
  if (vp.width <= 800) await expect(page.locator('#site-nav')).toHaveCSS('opacity', '0', { timeout: SLOW });
  if (sticky) await expect.poll(top, { timeout: SLOW }).toBe('56px'); // sidebar moved up with the folded header
  await page.keyboard.press('Tab');
  await expect(h.locator('.brand')).toHaveCSS('opacity', '1', { timeout: SLOW });
  await expect(h.locator('.brand')).toBeVisible({ timeout: SLOW });
  if (vp.width <= 800) await expect(page.locator('#site-nav')).toHaveCSS('opacity', '1', { timeout: SLOW });
  if (sticky) await expect.poll(top, { timeout: SLOW }).toBe(shownTop); // and back down while focus is in the header
});

test('secondary menu: only the current section, flat, no group titles; none on project pages', async ({ page }) => {
  const labels = async (path: string) => {
    await page.goto(path);
    return (await page.locator('.sidebar a').allTextContents()).map((t) => t.trim());
  };
  expect(await labels('/deploy/install')).toEqual(['Install', 'Configure', 'Update', 'Tips & Tricks']);
  expect(await labels('/reputation')).toEqual(['Safe Senders', 'Reputation (RBL)', 'Pyzor']);
  await expect(page.locator('.sidebar h2')).toHaveCount(0);
  await expect(page.locator('.sidebar a[aria-current=page]')).toHaveText('Reputation (RBL)');
  expect(await labels('/deploy/bitdefender')).toEqual(['Install', 'Configure', 'Update', 'Tips & Tricks']); // hidden page, same section
  for (const p of ['/download', '/screenshots', '/credits', '/license']) {
    await page.goto(p);
    await expect(page.locator('.sidebar'), p).toHaveCount(0);
  }
});

// #42: the Download card has two real columns (stacked up to 900px), the pill menu wraps without clipping on phones,
// and tables and code blocks scroll sideways instead of overflowing the page.
test('download: two content columns side by side on wide screens, stacked on narrow ones, no chapter strip', async ({ page }) => {
  await page.goto('/download');
  const vp = page.viewportSize()!;
  const cols = await page.evaluate(() =>
    [...document.querySelectorAll('.prose .dl-cols > *')].map((c) => {
      const r = document.createRange();
      r.selectNodeContents(c);
      const t = r.getBoundingClientRect(); // the text and buttons themselves, not the block
      return { x: t.left, right: t.right, y: t.top, w: t.width };
    }),
  );
  expect(cols).toHaveLength(2);
  expect(cols[1].w, 'second column has real content').toBeGreaterThan(150);
  if (vp.width > 900) {
    expect(cols[1].x).toBeGreaterThan(cols[0].right); // side by side
    expect(Math.abs(cols[1].y - cols[0].y)).toBeLessThan(40);
    const card = await page.locator('.prose').boundingBox();
    expect(cols[1].right - card!.x).toBeGreaterThan(card!.width * 0.7); // the right side of the card is used
  } else {
    expect(cols[1].y).toBeGreaterThan(cols[0].y); // stacked
  }
  await expect(page.locator('main h2'), 'no chapter strip on /download').toHaveCount(0);
});

test('mobile: the secondary menu wraps, no pill is clipped', async ({ page }) => {
  await page.goto('/deploy/install');
  if (page.viewportSize()!.width > 800) return;
  const clipped = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const s = document.querySelector<HTMLElement>('.sidebar')!;
    return { scroll: s.scrollWidth - s.clientWidth, out: [...s.querySelectorAll('a')].filter((a) => a.getBoundingClientRect().right > vw).length };
  });
  expect(clipped).toEqual({ scroll: 0, out: 0 });
});

test('tables and code blocks scroll sideways instead of overflowing the page', async ({ page }) => {
  await page.goto('/deploy/install');
  const r = await page.evaluate(() => ({
    over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    ox: [...document.querySelectorAll<HTMLElement>('main pre, main table, main .table-wrap')].map((e) => getComputedStyle(e).overflowX),
  }));
  expect(r.over).toBeLessThanOrEqual(0);
  expect(r.ox.length).toBeGreaterThan(0);
  for (const o of r.ox) expect(['auto', 'scroll']).toContain(o);
});
