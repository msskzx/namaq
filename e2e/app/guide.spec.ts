import type { Page } from '@playwright/test';
import { doorTo, expect, open, test } from './fixtures';

const row = (page: Page, want: string) => page.getByLabel(new RegExp(`^${want}، `));
const ticked = (page: Page, want: string) => page.getByLabel(new RegExp(`^${want}، تم$`));
const list = (page: Page) => page.getByRole('heading', { name: 'ابدأ من هنا' });

const bubble = (page: Page, says: string) => expect(page.getByText(says, { exact: true })).toBeVisible();
const card = (page: Page, name: string) => page.getByRole('link', { name: doorTo(name) });
const shaded = (page: Page, yes: boolean) => expect(page.getByTestId('spotlight')).toHaveCSS('opacity', yes ? '1' : '0');
const backTo = async (page: Page, path: string) => { await page.goBack(); await expect(page).toHaveURL(new RegExp(`${path}$`)); };

test.describe('the first-visit checklist', () => {
  test('shows the way to an ayah step by step, ticks it on arrival, and is gone at the next opening once all are done', async ({ page }) => {
    await open(page, '/quran');
    await row(page, 'افهم آية').click();
    await expect(page).toHaveURL(/\/quran$/);
    await bubble(page, 'اضغط بطاقة «الآيات»');
    await expect(card(page, 'الآيات')).toBeInViewport();
    await card(page, 'الآيات').click();
    await bubble(page, 'اختر أي سورة');
    await page.getByRole('link', { name: /^سورة الفَاتِحَة/ }).first().click();
    await bubble(page, 'اختر أي آية');
    await page.getByRole('link', { name: /^الفَاتِحَةْ ١: / }).first().click();
    await expect(page).toHaveURL(/\/ayah\?/);
    await bubble(page, 'وصلت. معناها في «تفسيرها»');
    await page.goBack();
    await page.goBack();
    await backTo(page, '/quran');
    await expect(ticked(page, 'افهم آية')).toBeInViewport();
    await expect(page.getByText('١ من ٣')).toBeVisible();

    await row(page, 'اختبر حفظك').click();
    await page.getByRole('link', { name: 'المصحف', exact: true }).click();
    await bubble(page, 'اضغط «سمّع»');
    await page.getByRole('button', { name: /^تسميع: / }).click();
    await page.getByRole('button', { name: 'ابدأ التسميع' }).click();
    await bubble(page, 'وصلت. اقرأ من حفظك، ثم أظهر الآية');

    await open(page, '/quran');
    await expect(ticked(page, 'اختبر حفظك')).toBeVisible();
    await row(page, 'اعرف معنى كلمة').click();
    await card(page, 'غريب القرآن').click();
    await bubble(page, 'اختر أي كلمة');
    await open(page, '/word?ids=1');
    await expect(page.getByRole('heading').first()).toBeVisible();
    await open(page, '/quran');
    await expect(card(page, 'الآيات')).toBeVisible();
    await expect(list(page)).toBeHidden();
  });

  test('leads to a battle on the map, and to what ties two people', async ({ page }) => {
    await open(page, '/tarajim');
    await row(page, 'اقرأ عن غزوة').click();
    await card(page, 'الغزوات والمعارك').click();
    await bubble(page, 'اضغط «الغزوات»');
    await page.getByRole('radio', { name: 'الغزوات' }).click();
    await bubble(page, 'اختر أي غزوة');
    await page.getByText('غزوة بدر').first().click();
    await expect(page).toHaveURL(/\/battle\?/);
    await bubble(page, 'وصلت. اقرأ هنا ما جرى فيها');
    await page.goBack();
    await backTo(page, '/tarajim');
    await expect(ticked(page, 'اقرأ عن غزوة')).toBeVisible();

    await row(page, 'اعرف ما يجمع بين شخصين').click();
    await card(page, 'العلاقات').click();
    await bubble(page, 'أضف شخصًا');
    for (const name of ['عمر بن الخطاب', 'عثمان بن عفان']) {
      await page.getByRole('button', { name: 'أضف', exact: true }).first().click();
      await page.getByRole('dialog').getByPlaceholder('ابحث باسم أو كنية أو لقب').fill(name);
      await page.getByRole('dialog').getByRole('button', { name: /^(عُمَرُ|عُثْمَانُ)/ }).first().click();
      await expect(page.getByRole('dialog')).toBeHidden();
    }
    await bubble(page, 'وصلت. هذا ما يجمع بينهما');
    await backTo(page, '/tarajim');
    await expect(ticked(page, 'اعرف ما يجمع بين شخصين')).toBeVisible();
  });

  test('points at the search of Hadith, and doing a thing another way ticks it', async ({ page }) => {
    await open(page, '/hadith-forty?n=1');
    await expect(page.getByRole('heading').first()).toBeVisible();
    await open(page, '/hadith');
    await expect(ticked(page, 'اقرأ حديثًا قصيرًا')).toBeVisible();
    await row(page, 'ابحث عن حديث').click();
    await bubble(page, 'اكتب كلمة من الحديث');
    const field = page.getByLabel('ابحث في الصحيحين');
    await field.fill('النيات');
    await bubble(page, 'وصلت. اختر الحديث لتقرأه كاملًا');
    await expect(page.getByText(/^الأحاديث/).first()).toBeVisible();
    await field.fill('');
    await expect(ticked(page, 'ابحث عن حديث')).toBeVisible();
    await row(page, 'اقرأ أذكار الصباح أو المساء').click();
    await page.getByRole('button', { name: 'أوقف المساعدة' }).click();
    await expect(page.getByText('اضغط بطاقة «الأذكار»')).toBeHidden();
  });

  test('darkens only the page in front', async ({ page }) => {
    await open(page, '/quran');
    await row(page, 'افهم آية').click();
    await shaded(page, true);
    await card(page, 'الآيات').click();
    await page.getByRole('link', { name: /^سورة الفَاتِحَة/ }).first().click();
    await bubble(page, 'اختر أي آية');
    await backTo(page, '/ayat');
    await bubble(page, 'اختر أي سورة');
    await shaded(page, true);
    await backTo(page, '/quran');
    await row(page, 'اختبر حفظك').click();
    await shaded(page, true);
    await page.getByRole('tab', { name: 'الرئيسية' }).click();
    await shaded(page, false);
  });

  test('closing ends one list, and the settings bring it back', async ({ page }) => {
    await open(page, '/quran');
    await page.getByRole('button', { name: 'أغلق «ابدأ من هنا»' }).click();
    await expect(list(page)).toBeHidden();
    await open(page, '/settings');
    await page.getByRole('button', { name: 'اعرض «ابدأ من هنا» من جديد' }).click();
    await expect(row(page, 'افهم آية')).toBeVisible();
  });
});
