import { expect, open, test } from './fixtures';

// The ayah page's «كلماتها» (owner, 2026-11-30, sketch ayah-sections/words-a2-calm): the ayah is the key. Each word a book
// explains is in calm gold; tapping one lights it and shows what both books say on it, his name first; the sheet draws the same.
test('tapping a word of the ayah in «كلماتها» shows what each book says on that word', async ({ page }) => {
  await open(page, '/ayah?key=43:79');
  const words = page.getByRole('link', { name: 'أَبۡرَمُوٓاْ', exact: true });
  await words.scrollIntoViewIfNeeded();
  await words.click();
  await expect(page.getByText('غريب القرآن لابن قتيبة', { exact: true })).toBeVisible();
  await expect(page.getByText(/^المفردات للراغب · \[برم\]$/)).toBeVisible();
  await page.getByRole('link', { name: 'مُبۡرِمُونَ', exact: true }).click();
  await expect(page.getByText('غريب القرآن لابن قتيبة', { exact: true })).toHaveCount(0);
  await expect(page.getByText(/^المفردات للراغب · \[برم\]$/)).toBeVisible();
  await page.getByRole('button', { name: 'معاني كلمات الآية' }).click();
  await expect(page.getByText(/^المفردات للراغب · \[برم\]$/)).toHaveCount(2);
  await expect(page.getByText(/مغلول اليد/).last()).toBeVisible();
});

// An entry of Ibn Qutaybah tied to no word of the ayah is not dropped: it shows under «كلماتها» on the ayah as a whole.
test('«كلماتها» keeps Ibn Qutaybah\'s entry that names no word of the ayah', async ({ page }) => {
  await open(page, '/ayah?key=2:19');
  const whole = page.getByText('غريب القرآن لابن قتيبة · على الآية', { exact: true });
  await whole.scrollIntoViewIfNeeded();
  await expect(whole).toBeVisible();
});
