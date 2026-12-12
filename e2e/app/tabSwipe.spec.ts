import { expect, open, test } from './fixtures';
import type { Page } from '@playwright/test';

// Owner, 2026-12-12: a sideways swipe on a tab's first page moves to the next tab, the page following the finger; a
// finger moving right brings in the tab on the left, as the mushaf turns. Inner pages keep the edge swipe for back.
const drag = async (page: Page, toward: 1 | -1, y = 100) => {
  const { width } = page.viewportSize()!;
  await page.mouse.move(width / 2, y);
  await page.mouse.down();
  for (let step = 1; step <= 10; step++) await page.mouse.move(width / 2 + toward * width * 0.045 * step, y);
  await page.mouse.up();
};

test('a sideways swipe on a first page moves along the bar, and stops at its ends', async ({ page }) => {
  await open(page, '/');
  const lit = (name: string) => expect(page.getByRole('tab', { name, exact: true })).toHaveAttribute('aria-selected', 'true');
  await lit('الرئيسية');
  await expect(page.getByRole('button', { name: 'القبلة', exact: true })).toBeVisible();
  await drag(page, 1);
  await expect(page).toHaveURL(/\/tarajim$/);
  await lit('التراجم');
  await drag(page, 1);
  await expect(page).toHaveURL(/\/quizzes$/);
  await drag(page, 1);
  await expect(page).toHaveURL(/\/quizzes$/);
  for (const path of ['/tarajim', '/', '/hadith', '/quran']) {
    await drag(page, -1);
    await expect(page).toHaveURL(new RegExp(`${path}$`));
  }
  await lit('القرآن');
});

test('an inner page does not swipe between tabs', async ({ page }) => {
  await open(page, '/tarajim');
  await page.getByRole('link', { name: 'النسب' }).first().click();
  await expect(page).toHaveURL(/\/nasab/);
  await drag(page, 1);
  await drag(page, -1);
  await expect(page).toHaveURL(/\/nasab/);
});
