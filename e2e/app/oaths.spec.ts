import { expect, open, test } from './fixtures';
import { SURAH_NAMES } from '../../shared/quran/surahNames';

test('the oaths page opens what Allah swears on, by and what others swear, each on its own page', async ({ page }) => {
  await open(page, '/oaths');
  await page.getByRole('link', { name: 'حال الإنسان' }).click();
  await expect(page).toHaveURL(/\/oath-part\?part=insan/);
  await expect(page.getByRole('heading', { name: 'على حال الإنسان' })).toBeVisible();
  await page.getByRole('button', { name: 'رجوع' }).filter({ visible: true }).last().click();
  await page.getByRole('link', { name: /^بالنبي ﷺ/ }).click();
  await expect(page.getByRole('heading', { name: `${SURAH_NAMES[15]} ٧٢`, exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'رجوع' }).filter({ visible: true }).last().click();
  await page.getByRole('link', { name: 'أقسم غيره' }).click();
  await expect(page.getByText('المشركون يوم القيامة')).toBeVisible();
});

test('the oaths page searches every oath, by Allah and by others', async ({ page }) => {
  await open(page, '/oaths');
  const field = page.getByRole('textbox', { name: 'ابحث في الأقسام' });
  await field.fill('والعصر');
  await expect(page.getByRole('heading', { name: new RegExp(`^${SURAH_NAMES[103]}`) })).toBeVisible();
  await field.fill('إخوة يوسف');
  await expect(page.getByText('إخوة يوسف عليه السلام').first()).toBeVisible();
});
