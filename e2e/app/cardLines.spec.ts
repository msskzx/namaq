import { expect, open, test } from './fixtures';
import type { Page } from '@playwright/test';

// A card inside a card is set off from what is above it by a line at its top; with nothing above it, that line is a
// stray rule under the card's own edge (owner, 2026-12-04, on the nasab's «النص»: "there is an extra line here …
// this happens in other pages as well"). For every inner card (ui/Card marks it `inner-card`, its card `card` or
// `feed-card`), the line shows exactly when something visible sits above it in that card. A card that
// begins with an ayah's place band has none: the band sets it off (owner, 2026-12-23).
async function innerCards(page: Page) {
  return page.evaluate(() => {
    // Layout on the web lands on fractional pixels; half a pixel is rounding, not room.
    const ROUNDING = 0.5;
    const px = (value: string) => parseFloat(value) || 0;
    const seen = (el: Element) => {
      const box = el.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) return false;
      const style = getComputedStyle(el);
      const ownText = [...el.childNodes].some(node => node.nodeType === Node.TEXT_NODE && node.textContent?.trim());
      return ownText || el.tagName === 'svg' || el.tagName === 'IMG' || px(style.borderTopWidth) > 0 || px(style.borderBottomWidth) > 0;
    };
    return [...document.querySelectorAll('[data-testid="inner-card"]')].flatMap(inner => {
      const card = inner.parentElement?.closest('[data-testid="card"], [data-testid="feed-card"]');
      const box = inner.getBoundingClientRect();
      if (!card || box.height === 0) return [];
      const above = [...card.querySelectorAll('*')].some(el => !el.contains(inner) && !inner.contains(el) && seen(el) && el.getBoundingClientRect().bottom <= box.top + ROUNDING);
      return [{ text: (inner as HTMLElement).innerText.slice(0, 30), line: px(getComputedStyle(inner).borderTopWidth) > 0, due: above && !inner.querySelector(':scope > [data-testid="ayah-place"]') }];
    });
  });
}

test('the nasab\'s «النص» has a line between its meetings and none over the first', async ({ page }) => {
  await open(page, '/nasab?slug=prophet-muhammad,abu-bakr-as-siddiq,umar-ibn-al-khattab');
  await page.getByText('النص', { exact: true }).click();
  await expect(page.getByText(/^يلتقيان في/).nth(1)).toBeVisible();
  await expect.poll(async () => (await innerCards(page)).map(({ line }) => line)).toEqual([false, true]);
});

for (const path of ['/', '/ayah?key=2:255', '/ayah?key=1:1']) {
  test(`every inner card on ${path} draws its line exactly when one is due`, async ({ page }) => {
    await open(page, path);
    await expect.poll(async () => (await innerCards(page)).length, { message: 'the page draws inner cards' }).toBeGreaterThan(0);
    await expect.poll(async () => (await innerCards(page)).filter(({ line, due }) => line !== due)).toEqual([]);
  });
}
