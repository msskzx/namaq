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
  await page.getByRole('link', { name: 'إخوة يوسف وغيرهم' }).click();
  await expect(page.getByRole('heading', { name: 'ما أقسم به الخلق' })).toBeVisible();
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

test('a link to an oath late in its group opens with that oath at the top', async ({ page }) => {
  await open(page, '/oath-part?at=75:1');
  const linked = page.getByRole('heading', { name: new RegExp(`^${SURAH_NAMES[75]}`) });
  const { height } = page.viewportSize()!;
  await expect.poll(async () => (await linked.boundingBox())?.y).toBeLessThan(height / 4);
  expect((await linked.boundingBox())!.y).toBeGreaterThan(0);
});

test('the notes on how the oaths were collected open from the oaths page', async ({ page }) => {
  await open(page, '/oaths');
  await page.getByRole('button', { name: /^المصدر/ }).first().click();
  await expect(page.getByText(/لم يراجع هذا العرض أحد من أهل العلم/)).toBeVisible();
});
