import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { pages } from './pages';

// Reduced motion: no transitions or drifting orbs, so colours are sampled at rest and software-rendered WebKit stays fast.
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

// WCAG AA contrast (4.5:1 text, 3:1 large text) in both themes, at every device/viewport project.
for (const theme of ['dark', 'light']) {
  for (const path of pages) {
    test(`contrast ${theme} ${path}`, async ({ page }) => {
      test.setTimeout(60_000); // axe on a full page; slow engines under load need headroom
      await page.addInitScript((t) => localStorage.setItem('theme', t), theme);
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      const r = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
      const bad = r.violations.flatMap((v) =>
        v.nodes.map((n) => `${n.target.join(' ')} ${(n.any[0]?.data as { contrastRatio?: number })?.contrastRatio ?? ''}`),
      );
      expect(bad, 'low-contrast elements').toEqual([]);
    });
  }
}
