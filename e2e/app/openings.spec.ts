import { expect, open, test } from './fixtures';
import { SURAH_NAMES } from '../../shared/quran/surahNames';

// Owner, 2026-12-20: the oath openings are not grouped by one scholar's reading; each surah carries every scholar's
// word, the reader picks whose grouping to see, and a scholar's chip opens the ayah page at «القسم» with his words.
test.describe('«القسم» in the openings page', () => {
  test('shows no grouping until a scholar is picked, and a scholar\'s chip opens his words on the ayah page', async ({ page }) => {
    await open(page, '/openings');
    await page.getByRole('link', { name: /^القسم،/ }).click();
    await expect(page).toHaveURL(/\/opening-kind\?kind=oath/);
    await expect(page.getByRole('radio', { name: 'بلا تجميع' })).toBeChecked();
    await expect(page.getByRole('heading', { name: /عند السيوطي/ })).toHaveCount(0);
    await page.getByRole('radio', { name: 'السيوطي' }).click();
    await expect(page.getByRole('heading', { name: /بالحيوان الناطق · عند السيوطي/ })).toBeVisible();
    await page.getByRole('radio', { name: 'بلا تجميع' }).click();
    await page.getByRole('button', { name: `السيوطي: بالحيوان الناطق، افتح كلامه في ${SURAH_NAMES[79]} ١` }).click();
    await expect(page).toHaveURL(/\/ayah\?key=79%3A1&at=oath&scholar=suyuti|\/ayah\?key=79:1&at=oath&scholar=suyuti/);
    await expect(page.getByRole('tab', { name: 'السيوطي' })).toHaveAttribute('aria-selected', 'true');
    await page.getByRole('tab', { name: 'ابن القيم' }).click();
    await expect(page.getByText(/فأقسم - سبحانه - بالملائكة/).filter({ visible: true })).toBeVisible();
  });
});
