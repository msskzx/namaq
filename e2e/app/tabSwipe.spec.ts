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

test('one press with a little horizontal drift opens the chosen tab', async ({ page }) => {
  await open(page, '/');
  const tab = page.getByRole('tab', { name: 'التراجم', exact: true });
  await expect(tab).toBeVisible();
  const box = (await tab.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 13, y);
  await page.mouse.up();
  await expect(page).toHaveURL(/\/tarajim$/);
});

test('a sideways swipe on a first page moves along the bar, and stops at its ends', async ({ page }) => {
  await open(page, '/');
  const lit = (name: string) => expect(page.getByRole('tab', { name, exact: true })).toHaveAttribute('aria-selected', 'true');
  await lit('الرئيسية');
  await expect(page.getByRole('link', { name: 'الأدوات', exact: true })).toBeVisible();
  await drag(page, 1);
  await expect(page).toHaveURL(/\/tarajim$/);
  await lit('التراجم');
  await drag(page, 1);
  await expect(page).toHaveURL(/\/scenes$/);
  // The row of sections fits this screen, so there is nothing in it to scroll and a swipe over it moves the tabs.
  const sections = (await page.getByRole('tablist', { name: 'أقسام المشاهد' }).boundingBox())!;
  const over = sections.y + sections.height / 2;
  await drag(page, 1, over);
  await expect(page).toHaveURL(/\/scenes$/);
  await drag(page, -1, over);
  await expect(page).toHaveURL(/\/tarajim$/);
  for (const path of ['/', '/hadith', '/quran']) {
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

test('a swipe over a row that runs past the screen scrolls the row, not the tabs', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await open(page, '/scenes');
  const sections = (await page.getByRole('tablist', { name: 'أقسام المشاهد' }).boundingBox())!;
  await drag(page, -1, sections.y + sections.height / 2);
  await drag(page, -1, sections.y + 200);
  await expect(page).toHaveURL(/\/tarajim$/);
});
