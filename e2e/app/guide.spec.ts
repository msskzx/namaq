import type { Page } from '@playwright/test';
import { doorTo, expect, open, test } from './fixtures';

const row = (page: Page, want: string) => page.getByLabel(new RegExp(`^${want}، `));
const ticked = (page: Page, want: string) => page.getByLabel(new RegExp(`^${want}، تمت$`));
const list = (page: Page) => page.getByRole('heading', { name: 'ابدأ من هنا' });

const bubble = (page: Page, says: string) => expect(page.getByText(says, { exact: true })).toBeVisible();
const card = (page: Page, name: string) => page.getByRole('link', { name: doorTo(name) });
const shaded = (page: Page, yes: boolean) => expect(page.getByTestId('spotlight')).toHaveCSS('opacity', yes ? '1' : '0');
const backTo = async (page: Page, path: string) => { await page.goBack(); await expect(page).toHaveURL(new RegExp(`${path}$`)); };

test.describe('the first-visit checklist', () => {
  test('shows the way to an ayah step by step and ticks it on arrival', async ({ page }) => {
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
    await bubble(page, 'اضغط بطاقة «تفسيرها»');
    await page.getByRole('link', { name: /^تفسيرها/ }).click();
    await bubble(page, 'وصلت. هذا معنى الآية');
    await page.goBack();
    await page.goBack();
    await page.goBack();
    await backTo(page, '/quran');
    await expect(ticked(page, 'افهم آية')).toBeInViewport();
    await expect(page.getByText('١ من ٧')).toBeVisible();

    await page.getByRole('button', { name: 'المزيد', exact: true }).click();
    await row(page, 'اعرف معنى كلمة').click();
    await card(page, 'غريب القرآن').click();
    await bubble(page, 'اختر أي كلمة');
  });

  test('leads to a story of the sira', async ({ page }) => {
    await open(page, '/tarajim');
    await row(page, 'اقرأ قصة من السيرة').click();
    await bubble(page, 'اضغط بطاقة «قصص السيرة»');
    await card(page, 'قصص السيرة').click();
    await bubble(page, 'اختر أي بطاقة');
    await page.getByRole('link', { name: 'غزوة بدر' }).filter({ visible: true }).first().click();
    await bubble(page, 'اختر أي قصة');
    await page.getByRole('link').filter({ hasText: '١' }).filter({ visible: true }).first().click();
    await expect(page).toHaveURL(/\/story\?/);
    await bubble(page, 'وصلت. اسحب جانبًا لتقرأ القصة التالية');
    await page.goBack();
    await page.goBack();
    await backTo(page, '/tarajim');
    await expect(ticked(page, 'اقرأ قصة من السيرة')).toBeVisible();
  });

  test('leads to reciting, the same on a second visit', async ({ page }) => {
    await open(page, '/quran');
    const { width, height } = page.viewportSize()!;
    for (const visit of ['first', 'again, over the recitation left in the mushaf']) await test.step(visit, async () => {
      await row(page, 'اختبر حفظك').click();
      await page.getByRole('link', { name: 'المصحف', exact: true }).click();
      await bubble(page, 'اضغط «سمّع»');
      await page.getByRole('button', { name: /^تسميع: / }).click();
      await page.getByRole('button', { name: 'ابدأ التسميع' }).click();
      await bubble(page, 'اقرأ من حفظك، ثم المس الصفحة لتظهر الآية');
      await page.mouse.click(width / 2, height / 2);
      await bubble(page, 'وصلت. أكمل هكذا آية بعد آية');
      await backTo(page, '/quran');
    });
    await expect(ticked(page, 'اختبر حفظك')).toBeVisible();
  });

  test('leads from Home to the mushaf through the Quran tab, to a section, and to what was searched', async ({ page }) => {
    await open(page, '/');
    await row(page, 'افتح المصحف').click();
    await bubble(page, 'اضغط قسم «القرآن»');
    await card(page, 'القرآن').click();
    await bubble(page, 'اضغط هذه البطاقة لتفتح المصحف');
    await shaded(page, true);
    await page.getByRole('link', { name: 'المصحف', exact: true }).click();
    await bubble(page, 'وصلت. اسحب جانبًا لتقلب الصفحة');
    await open(page, '/');
    await expect(ticked(page, 'افتح المصحف')).toBeVisible();
    await expect(ticked(page, 'افتح قسمًا')).toBeVisible();

    await row(page, 'ابحث عن آية أو حديث أو شخص').click();
    await bubble(page, 'اضغط خانة البحث');
    await page.getByRole('button', { name: 'البحث' }).first().click();
    await bubble(page, 'اكتب كلمة أو اسم شخص');
    await page.getByLabel('ابحث في كل شيء').filter({ visible: true }).last().fill('عمر بن الخطاب');
    await bubble(page, 'اختر أي نتيجة');
    await page.getByRole('link', { name: /^عُمَرُ بنُ الخَطَّابِ|^عمر بن الخطاب/ }).filter({ visible: true }).first().click();
    await bubble(page, 'وصلت. هذا ما بحثت عنه');
  });

  test('leads to a story of a prophet, another reading, similar ayat and two surahs side by side', async ({ page }) => {
    await open(page, '/quran');
    await page.getByRole('button', { name: 'المزيد', exact: true }).click();
    await row(page, 'اقرأ قصة نبي').click();
    await card(page, 'قصص الأنبياء').click();
    await bubble(page, 'اختر أي قصة');
    await page.getByRole('link', { name: /آدم/ }).filter({ visible: true }).first().click();
    await bubble(page, 'وصلت. هذه قصته في القرآن والحديث');
    await page.goBack();
    await backTo(page, '/quran');

    await row(page, 'اقرأ آية بقراءة أخرى').click();
    await card(page, 'القراءات').click();
    await bubble(page, 'اختر أي قارئ');
    await page.getByRole('tab', { name: 'نافع', exact: true }).first().click();
    await bubble(page, 'وصلت. هنا ما قرأه بغير قراءة حفص');
    await backTo(page, '/quran');

    await row(page, 'ميّز بين آيات متشابهة').click();
    await card(page, 'متشابهات القرآن').click();
    await bubble(page, 'اختر أي آية');
    await page.getByRole('link', { name: /، ونظيرها/ }).first().click();
    await bubble(page, 'وصلت. هنا ما تتفق فيه الآيات وما تفترق');
    await backTo(page, '/quran');

    await row(page, 'قارن بين سورتين').click();
    await card(page, 'مقارنة السور').click();
    await bubble(page, 'اضغط هنا لتختار سورتين');
    await page.getByRole('button', { name: /^اختر سورتين/ }).click();
    await page.getByRole('dialog').getByRole('button', { name: /^آدم وبنو إسرائيل/ }).click();
    await bubble(page, 'وصلت. هنا ما تشابه واختلف بينهما');
    await backTo(page, '/quran');
    await expect(page.getByText('٤ من ٧')).toBeVisible();
  });

  test('is gone at the next opening once all are done', async ({ page }) => {
    for (const way of ['/hadith-forty?n=1', '/hadith-sahih?book=bukhari&n=1&query=النيات&part=0', '/dhikr?occasion=distress']) {
      await open(page, way);
      await expect(page.getByRole('heading').first()).toBeVisible();
    }
    await open(page, '/hadith');
    await expect(card(page, 'الأذكار')).toBeVisible();
    await expect(list(page)).toBeHidden();
  });

  test('leads to a battle, to its place on the map, and to what ties two people', async ({ page }) => {
    await open(page, '/tarajim');
    await row(page, 'اقرأ عن غزوة').click();
    await card(page, 'الغزوات والمعارك').click();
    await bubble(page, 'اختر أي غزوة');
    await page.getByRole('link', { name: /^افتح غزوة / }).first().click();
    await expect(page).toHaveURL(/\/battle\?/);
    await expect(page.getByText(/^وصلت/)).toBeVisible();
    await page.goBack();
    await backTo(page, '/tarajim');
    await expect(ticked(page, 'اقرأ عن غزوة')).toBeVisible();

    await page.getByRole('button', { name: 'المزيد', exact: true }).click();
    await row(page, 'اعرف أين وقعت غزوة').click();
    await card(page, 'الخريطة').click();
    await page.getByLabel('ابحث في الخريطة').fill('الأبواء');
    await page.getByRole('button', { name: /غزوة الأبواء/ }).first().click();
    await expect(page.getByRole('button', { name: /غزوة الأبواء .*موضعها/ })).toBeVisible();
    await bubble(page, 'اضغط أي موضع على الخريطة');
    await backTo(page, '/tarajim');
    for (const place of [/^تبوك$/, /^بدر، أحد، /]) await test.step(`${place}`, async () => {
      await row(page, 'اعرف أين وقعت غزوة').click();
      await card(page, 'الخريطة').click();
      await bubble(page, 'اضغط «الغزوات»');
      await page.getByRole('radio', { name: 'الغزوات' }).click();
      await bubble(page, 'اضغط أي موضع على الخريطة');
      await page.getByRole('button', { name: place }).click();
      await bubble(page, 'وصلت. هنا وقعت. اضغط البطاقة لتقرأ عنها');
      await backTo(page, '/tarajim');
    });
    await expect(ticked(page, 'اعرف أين وقعت غزوة')).toBeVisible();

    await row(page, 'اعرف العلاقة بين شخصين').click();
    await card(page, 'العلاقات').click();
    await bubble(page, 'أزل هذا الشخص لتختار غيره');
    await page.getByRole('button', { name: /^إزالة / }).filter({ visible: true }).last().click();
    await bubble(page, 'أضف شخصًا');
    await page.getByRole('button', { name: 'أضف', exact: true }).first().click();
    await page.getByRole('dialog').getByPlaceholder('ابحث باسم أو كنية أو لقب').fill('عثمان بن عفان');
    await page.getByRole('dialog').getByRole('button', { name: /^عُثْمَانُ/ }).first().click();
    await bubble(page, 'وصلت. هذا ما يجمع بينهما');
    await backTo(page, '/tarajim');
    await expect(ticked(page, 'اعرف العلاقة بين شخصين')).toBeVisible();
  });

  test('leads to where two lineages meet, and to what two people lived together', async ({ page }) => {
    await open(page, '/tarajim');
    await expect(row(page, 'اقرأ عن غزوة')).toBeVisible();
    await expect(row(page, 'اعرف أين يلتقي نسب شخصين')).toBeHidden();
    await page.getByRole('button', { name: 'المزيد', exact: true }).click();
    await row(page, 'اعرف أين يلتقي نسب شخصين').click();
    await card(page, 'النسب').click();
    await bubble(page, 'أزل هذا الشخص لتختار غيره');
    await page.getByRole('button', { name: /^إزالة / }).filter({ visible: true }).last().click();
    await bubble(page, 'أضف شخصًا لترى أين يلتقي نسبهما');
    await page.getByRole('button', { name: 'أضف', exact: true }).first().click();
    await page.getByRole('dialog').getByPlaceholder('ابحث باسم أو كنية أو لقب').fill('عمر بن الخطاب');
    await page.getByRole('dialog').getByRole('button', { name: /^عُمَرُ/ }).first().click();
    await bubble(page, 'وصلت. يلتقي نسبهما عند أعلى اسم');
    await backTo(page, '/tarajim');
    await expect(ticked(page, 'اعرف أين يلتقي نسب شخصين')).toBeVisible();

    await row(page, 'اقرأ أحداثًا اشترك فيها شخصان').click();
    await card(page, 'حياتهم معًا').click();
    await bubble(page, 'أزل هذا الشخص لتختار غيره');
    await page.getByRole('button', { name: /^إزالة / }).filter({ visible: true }).last().click();
    await bubble(page, 'أضف شخصًا');
    await page.getByRole('button', { name: 'أضف', exact: true }).filter({ visible: true }).first().click();
    await page.getByRole('dialog').getByPlaceholder('ابحث باسم أو كنية أو لقب').fill('عمر بن الخطاب');
    await page.getByRole('dialog').getByRole('button', { name: /^عُمَرُ/ }).first().click();
    await bubble(page, 'اختر سنة');
    await page.getByRole('button', { name: /^السنة ٢$/ }).first().click();
    await bubble(page, 'وصلت. هذا ما جرى فيها');
    await backTo(page, '/tarajim');
    await expect(ticked(page, 'اقرأ أحداثًا اشترك فيها شخصان')).toBeVisible();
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
    await bubble(page, 'اختر أي حديث');
    await page.getByRole('link', { name: /صحيح البخاري ١،/ }).click();
    await bubble(page, 'وصلت. هذا الحديث كاملًا');
    await backTo(page, '/hadith');
    await field.fill('');
    await expect(ticked(page, 'ابحث عن حديث')).toBeVisible();
    await row(page, 'اقرأ أذكار الصباح أو المساء').click();
    await page.getByRole('button', { name: 'أوقف المساعدة' }).click();
    await expect(page.getByText('اضغط بطاقة «الأذكار»')).toBeHidden();
    await row(page, 'اقرأ أذكار الصباح أو المساء').click();
    await card(page, 'الأذكار').click();
    await bubble(page, 'اختر أذكار الصباح أو المساء');
    await page.getByRole('button', { name: /^أذكار الصباح/ }).click();
    await bubble(page, 'اختر أي ذكر');
    await page.getByRole('button', { name: /٣ مرات$/ }).first().click();
    await bubble(page, 'اضغط الذكر كلما قلته');
    await page.getByRole('button', { name: /^عُدَّ مرة/ }).first().click();
    await bubble(page, 'وصلت. هكذا تعدّ كل ذكر');
    await page.getByRole('tab', { name: 'الحديث' }).click();
    await expect(page.getByRole('heading', { name: 'أنهيتها كلها' })).toBeVisible();
    await expect(page.getByText('٣ من ٣')).toBeVisible();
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
