import { expect, loose, open, test } from './fixtures';

// «الفهرس» on the qira'at page (owner, 2026-12-26): a surah tapped there starts the list at its first place.
test('the index of the qiraat page opens a surah, and the places before it are one tap away', async ({ page }) => {
  await open(page, '/qiraat');
  await expect(page.getByRole('heading', { name: loose(/^الفاتحة ٤$/) })).toBeVisible();
  await page.getByRole('button', { name: 'فهرس القراءات بالسور' }).click();
  await page.getByRole('dialog').getByRole('button', { name: loose(/سورة آل عمران/) }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: loose(/^آل عمران /) }).first()).toBeInViewport();
  await expect(page.getByRole('heading', { name: loose(/^الفاتحة ٤$/) })).toHaveCount(0);
  await page.getByRole('button', { name: 'المواضع قبلها' }).click();
  await expect(page.getByRole('heading', { name: loose(/^الفاتحة ٤$/) })).toBeVisible();
});
