import { expect, open, test } from './fixtures';

// A search never opens the keyboard by itself; before typing it offers what can be tapped (owner, 2026-12-05):
// the main search shows the reader's recent searches and the pages to browse, a book's search its own recent searches.
test('the main search opens on recent searches and pages to browse, with no keyboard', async ({ page }) => {
  await open(page, '/search');
  const field = page.getByPlaceholder('ابحث', { exact: true });
  await expect(page.getByRole('button', { name: 'الغزوات والمعارك' })).toBeVisible();
  await expect(field).not.toBeFocused();

  await field.fill('غزوة أحد');
  await page.getByRole('link', { name: 'غزوة أحد', exact: true }).first().click();
  await expect(page).toHaveURL(/\/battle\?slug=/);

  await open(page, '/search');
  await expect(field).not.toBeFocused();
  await page.getByRole('button', { name: 'ابحث عن غزوة أحد' }).click();
  await expect(field).toHaveValue('غزوة أحد');
  await expect(page.getByRole('link', { name: 'غزوة أحد', exact: true }).first()).toBeVisible();

  await field.fill('');
  await page.getByRole('button', { name: 'احذف «غزوة أحد»' }).click();
  await expect(page.getByRole('button', { name: 'ابحث عن غزوة أحد' })).toHaveCount(0);
});

test("a book's search keeps that book's recent searches", async ({ page }) => {
  await open(page, '/book?id=sadi');
  await page.getByRole('button', { name: 'ابحث في الكتاب' }).click();
  const field = page.getByPlaceholder('كلمة أو عبارة في الكتاب');
  await expect(field).toBeVisible();
  await expect(field).not.toBeFocused();
  await field.fill('الصراط');
  await field.press('Enter');
  await field.fill('');
  await page.getByRole('button', { name: 'ابحث عن الصراط' }).click();
  await expect(field).toHaveValue('الصراط');
});
