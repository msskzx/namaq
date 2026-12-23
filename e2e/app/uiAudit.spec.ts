import type { Page } from '@playwright/test';
import { expect, open, test } from './fixtures';

// Issue 1750, a walk through every page at phone size.

const scrollDown = (page: Page) => page.evaluate(() => {
  const area = (box: Element) => box.clientHeight * box.clientWidth;
  const scrollers = [...document.querySelectorAll('div')].filter(box => !box.closest('[aria-hidden="true"]')
    && /auto|scroll/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight + 40);
  const largest = scrollers.sort((a, b) => area(b) - area(a))[0];
  if (largest) largest.scrollTop += 600;
});

const opacityAt = (page: Page, text: string) => page.getByText(text).filter({ visible: true }).first().evaluate(node => {
  let seen = 1;
  for (let box: Element | null = node; box; box = box.parentElement) seen *= Number(getComputedStyle(box).opacity);
  return seen;
});

// Nothing stays pinned over a page but the bars (owner, 2026-12-12).
for (const { path, row } of [
  { path: '/words', row: 'تفسير غريب القرآن، ' },
  { path: '/dhikr?occasion=morning', row: 'أذكار الصباح' },
  { path: '/oaths', row: 'أقسم غيره' },
]) {
  test(`the row under the bar leaves ${path} as it scrolls`, async ({ page }) => {
    await open(page, path);
    await expect.poll(() => opacityAt(page, row)).toBe(1);
    await expect.poll(async () => { await scrollDown(page); return opacityAt(page, row); }).toBe(0);
  });
}

test('a first-visit hint leaves with the first scroll, and does not come back', async ({ page }) => {
  await open(page, '/utilities');
  await page.getByRole('radio', { name: 'الأذكار' }).click();
  const hint = page.getByRole('button', { name: /اضغط لإخفاء التلميح/ });
  await expect(hint).toBeVisible();
  await scrollDown(page);
  await expect(hint).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole('radio', { name: 'الأذكار' })).toBeVisible();
  await expect(hint).toHaveCount(0);
});

test('a question opened from search keeps the page margin', async ({ page }) => {
  await open(page, '/quiz/found?kind=TARAJIM_KUNYA&at=0');
  const right = (await page.getByRole('button', { name: /^تلميح/ }).filter({ visible: true }).first().boundingBox())!;
  const left = (await page.getByRole('button', { name: 'أظهر الجواب' }).filter({ visible: true }).first().boundingBox())!;
  expect(left.x).toBeGreaterThanOrEqual(16);
  expect(right.x + right.width).toBeLessThanOrEqual(page.viewportSize()!.width - 16);
});

test('a name longer than the card stays inside it', async ({ page }) => {
  await open(page, '/battle?slug=badr');
  const chips = page.getByRole('button', { name: /بن/ });
  await expect(chips.first()).toBeAttached();
  const width = page.viewportSize()!.width;
  const outside = await chips.evaluateAll((all, screen) => all.map(chip => chip.getBoundingClientRect())
    .filter(box => box.width > 0 && (box.left < 0 || box.right > screen)).length, width);
  expect(outside).toBe(0);
});

test('an address the app does not know says so in Arabic and leads home', async ({ page }) => {
  await open(page, '/no-such-page');
  await expect(page.getByText('لا صفحة بهذا العنوان.')).toBeVisible();
  await page.getByRole('button', { name: 'الرئيسية' }).click();
  await expect(page).toHaveURL(/\/$/);
});
