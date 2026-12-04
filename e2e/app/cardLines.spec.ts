import { expect, open, test } from './fixtures';
import type { Page } from '@playwright/test';

// A card inside a card is set off from what is above it by a line at its top; with nothing above it, that line is a
// stray rule under the card's own edge (owner, 2026-12-04, on the nasab's «النص»: "there is an extra line here …
// this happens in other pages as well"). Every inner card's top line must have something above it in its card, and
// the lines between inner cards stay.
async function innerLines(page: Page) {
  return page.evaluate(() => {
    const px = (value: string) => parseFloat(value) || 0;
    const lined = [...document.querySelectorAll('div')].filter(el => {
      const style = getComputedStyle(el);
      return px(style.borderTopWidth) === 1 && !px(style.borderLeftWidth) && !px(style.borderRightWidth) && !px(style.borderBottomWidth) && el.getBoundingClientRect().height > 0;
    });
    const cardOf = (el: Element) => {
      for (let up = el.parentElement; up; up = up.parentElement) {
        const style = getComputedStyle(up);
        if (px(style.borderTopWidth) >= 1 && px(style.borderLeftWidth) >= 1 && px(style.borderRightWidth) >= 1 && px(style.borderTopLeftRadius) >= 10) return up;
      }
      return null;
    };
    return lined.flatMap(el => {
      const card = cardOf(el);
      if (!card) return [];
      const style = getComputedStyle(card);
      const above = el.getBoundingClientRect().top - card.getBoundingClientRect().top - px(style.borderTopWidth) - px(style.paddingTop);
      return [{ text: (el as HTMLElement).innerText.slice(0, 30), stray: above <= 1 }];
    });
  });
}

test('the nasab\'s «النص» has a line between its meetings and none over the first', async ({ page }) => {
  await open(page, '/nasab?slug=prophet-muhammad,abu-bakr-as-siddiq,umar-ibn-al-khattab');
  await page.getByText('النص', { exact: true }).click();
  await expect(page.getByText(/^يلتقيان في/).nth(1)).toBeVisible();
  await expect.poll(async () => (await innerLines(page)).map(line => line.stray)).toEqual([false]);
});

for (const path of ['/', '/ayah?key=2:255', '/person?slug=umar-ibn-al-khattab', '/books', '/hadith-forty']) {
  test(`no inner card on ${path} has a line with nothing above it`, async ({ page }) => {
    await open(page, path);
    await page.waitForTimeout(1500);
    await expect.poll(async () => (await innerLines(page)).filter(line => line.stray).map(line => line.text)).toEqual([]);
  });
}
