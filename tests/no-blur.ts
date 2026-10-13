import type { Page } from '@playwright/test';

// Software-rendered WebKit (CI has no GPU) needs 5-40 s for one frame of a page with several backdrop-filter blur(30px)
// layers (#51), so scroll events, rAF and "stable" click checks stall. Behavioural specs call this to switch the blur
// off on every load; real devices have a GPU. The blur itself is asserted by its own spec (computed style, #32).
export async function withoutBlur(page: Page) {
  await page.addInitScript(() => {
    const add = () => {
      const s = document.createElement('style');
      s.id = 'no-blur';
      s.textContent = '*,*::before,*::after{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}';
      document.head.append(s);
    };
    if (document.head) add();
    else document.addEventListener('DOMContentLoaded', add);
  });
}

export const blurOn = (page: Page) => page.evaluate(() => document.getElementById('no-blur')?.remove());
