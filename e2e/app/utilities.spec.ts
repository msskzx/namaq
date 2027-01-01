import { adhkarFor, dhikrById } from '../../shared/adhkar';
import { num } from '../../shared/quran/arabicNumber';
import type { Locator, Page } from '@playwright/test';
import { doorTo, expect, open, openTool, swipePager, test } from './fixtures';

// The utilities open from the tools page (owner, 2026-12-24): «القبلة والصلاة» on the qibla, «الأذكار» on the adhkar. Two
// pages since 2026-11-23: «القبلة والصلاة» (the date, the prayer times, the qibla under them) and «الأذكار».
/** A dhikr's row in a list is named by its first words. */
const rowOf = (id: string) => {
  const content = dhikrById(id)!.content;
  const start = content.kind === 'text' ? content.text.split(/\s+/).slice(0, 3).join(' ') : '';
  return new RegExp(`^${start.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`);
};

const tools = async (page: import('@playwright/test').Page) => {
  await openTool(page, 'القبلة والصلاة');
  await expect(page.getByRole('radio', { name: 'القبلة والصلاة' })).toBeChecked();
};

test('the tools page: prayer times for a picked city, the qibla under them, and the Hijri month', async ({ page }) => {
  await open(page, '/');
  await tools(page);
  await page.getByRole('button', { name: 'اختر مدينة' }).filter({ visible: true }).first().click();
  await page.getByLabel('ابحث عن مدينة').fill('القاهرة');
  await page.getByRole('radio', { name: 'القاهرة' }).click();
  await expect(page.getByRole('button', { name: /^المكان وطريقة الحساب: القاهرة/ }).filter({ visible: true }).first()).toBeVisible();
  for (const prayer of ['الفجر', 'الشروق', 'الظهر', 'العصر', 'المغرب', 'العشاء']) await expect(page.getByLabel(new RegExp(`^${prayer} `)).filter({ visible: true }).first()).toBeVisible();
  await expect(page.getByLabel(/^الصلاة التالية /).filter({ visible: true }).first()).toBeVisible();
  // The times are drawn round a dial or down the day's line (owner, 2026-11-24); the line is kept after a reload, bells and all.
  await page.getByRole('tab', { name: 'خط' }).filter({ visible: true }).first().click();
  await page.reload();
  await expect(page.getByRole('radio', { name: 'القبلة والصلاة' })).toBeChecked();
  await expect(page.getByRole('tab', { name: 'خط' }).filter({ visible: true }).first()).toHaveAttribute('aria-selected', 'true');
  for (const prayer of ['الفجر', 'العشاء']) await expect(page.getByLabel(new RegExp(`^${prayer} `)).filter({ visible: true }).first()).toBeVisible();

  // The dial's label names the qibla's bearing from the picked city.
  const dial = page.getByRole('img', { name: /^القبلة ١٣[٥-٧]° من الشمال/ }).filter({ visible: true }).first();
  await dial.scrollIntoViewIfNeeded();
  await expect(dial).toBeVisible();

  await page.getByRole('button', { name: 'التقويم الهجري' }).filter({ visible: true }).first().click();
  await page.getByRole('button', { name: 'الشهر التالي' }).click();
  await page.getByRole('button', { name: 'عودة إلى الشهر الحالي' }).click();
  await expect(page.getByRole('button', { name: 'عودة إلى الشهر الحالي' })).toHaveCount(0);
});

test('a sideways swipe moves to the adhkar and its icon', async ({ page }) => {
  await open(page, '/');
  await tools(page);
  await swipePager(page, -1);
  await expect(page.getByRole('radio', { name: 'الأذكار' })).toBeChecked();
  // A tap on an icon moves the pages the other way.
  await page.getByRole('radio', { name: 'القبلة والصلاة' }).click();
  await expect(page.getByRole('button', { name: 'التقويم الهجري' }).filter({ visible: true })).toBeInViewport();
});

const onScreen = async (page: Page, found: Locator) => {
  const width = page.viewportSize()?.width ?? 0;
  const at = async () => {
    const boxes = await Promise.all((await found.all()).map(one => one.boundingBox()));
    return boxes.findIndex(box => box && box.x >= 0 && box.x + box.width <= width);
  };
  await expect.poll(at, `${found} is on screen`).not.toBe(-1);
  return found.nth(await at());
};

// Owner, 2026-12-29: leaving the adhkar and coming back starts at the list of times, not at the last one opened.
test('the adhkar open on their times again after leaving', async ({ page }) => {
  await open(page, '/');
  await openTool(page, 'الأذكار');
  const times = page.getByRole('button', { name: /^أذكار المساء،/ }).filter({ visible: true }).first();
  await times.click();
  await expect(page.getByRole('heading', { name: 'أذكار المساء' }).filter({ visible: true })).toBeVisible();
  await page.getByRole('button', { name: rowOf('morning-evening-name') }).filter({ visible: true }).first().click();
  await expect(page).toHaveURL(/\/dhikr/);
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'أذكار المساء' }).filter({ visible: true })).toBeVisible();
  await page.goBack();
  await page.getByRole('link', { name: doorTo('الأذكار') }).filter({ visible: true }).click();
  await expect(times).toBeVisible();
  await expect(page.getByRole('heading', { name: 'أذكار المساء' }).filter({ visible: true })).toHaveCount(0);
});

// The adhkar (owner, 2026-11-24): the times as a list, a time's adhkar as rows, a dhikr open full screen that swipes
// through the rest; what was said is kept until the day ends.
test('the adhkar: a time, its list, a dhikr open with its count kept for the day, its details and its source', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-26T06:00:00Z'));
  await open(page, '/');
  await tools(page);
  await page.getByRole('radio', { name: 'الأذكار' }).click();
  await page.getByRole('button', { name: /^أذكار الصباح،/ }).filter({ visible: true }).first().click();
  await expect(page.getByRole('heading', { name: 'أذكار الصباح' }).filter({ visible: true })).toBeVisible();
  await page.getByRole('button', { name: rowOf('morning-evening-name') }).filter({ visible: true }).first().click();
  await expect(page).toHaveURL(/\/dhikr/);
  // The card is the counter (owner, 2026-12-05): a tap on what is said counts; only a number the hadith states is counted to.
  const ring = page.getByRole('button', { name: /^عُدَّ مرة/ }).filter({ visible: true }).first();
  // Its name gives the count, then the words said, so a screen reader hears what to say.
  const name = dhikrById('morning-evening-name')!.content;
  await expect(ring).toHaveAccessibleName(`عُدَّ مرة، ٠ من ٣، ${name.kind === 'text' ? name.text : ''}`);
  for (const n of ['١', '٢']) { await ring.click(); await expect(ring).toHaveAccessibleName(new RegExp(`^عُدَّ مرة، ${n} من ٣،`)); }
  await ring.click();
  // Said three times, it is kept for today, and the next dhikr comes in; a swipe back shows it done (owner, 2026-12-05: no previous/next row).
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('adhkar-said') ?? 'null')?.counts)).toEqual({ 'morning:morning-evening-name': { n: 3, of: 3 } });
  const morning = adhkarFor('morning');
  const nextOne = num(morning.findIndex(item => item.id === 'morning-evening-name') + 2);
  await expect(page.getByLabel(`الذكر ${nextOne} من ${num(morning.length)}، قلت ١`, { exact: true })).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('button', { name: 'السابق' })).toHaveCount(0);
  await swipePager(page, -1);
  // Done, the card no longer counts: it is not a button any more.
  await expect(page.getByLabel('قلته اليوم', { exact: true }).filter({ visible: true }).first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'قلته اليوم' })).toHaveCount(0);
  await page.reload();
  await expect(page.getByLabel('قلته اليوم', { exact: true }).filter({ visible: true }).first()).toBeVisible();
  await page.getByRole('button', { name: 'من جديد' }).filter({ visible: true }).first().click();
  await expect(page.getByRole('button', { name: /^عُدَّ مرة/ }).filter({ visible: true }).first()).toHaveAccessibleName(/^عُدَّ مرة، ٠ من ٣،/);
  // The page holds only the dhikr; its report is on a page of its own (owner, 2026-12-30).
  const report = page.getByText(/هذا لفظ الترمذي/).filter({ visible: true });
  await expect(report).toHaveCount(0);
  await page.getByRole('button', { name: 'افتح تفاصيل الذكر' }).filter({ visible: true }).first().click();
  await expect(page).toHaveURL(/\/dhikr-details/);
  await expect(await onScreen(page, page.getByText(/هذا لفظ الترمذي/))).toBeVisible();
  await page.goBack();
  // The dhikr's source line names the books; the grades are in its sheet, with al-Nawawi's words (owner, 2026-11-20, 2026-12-05).
  await (await onScreen(page, page.getByRole('button', { name: /^المصدر: الأذكار ٧٨ ح٢١٣، / }))).click();
  await expect(page.getByText('«قال الترمذي: هذا حديث حسن صحيح»', { exact: false }).filter({ visible: true }).first()).toBeVisible();
});

test('a search finds a dhikr, on the adhkar page and in the app\'s search, and opens it', async ({ page }) => {
  await open(page, '/');
  await tools(page);
  await page.getByRole('radio', { name: 'الأذكار' }).click();
  await page.getByLabel('ابحث في الأذكار').filter({ visible: true }).first().fill('بك أصبحنا');
  await page.getByRole('button', { name: rowOf('morning-by-you') }).filter({ visible: true }).first().click();
  await expect(page.getByRole('button', { name: /^المصدر: الأذكار ٧٧ ح٢٠٨، / }).filter({ visible: true }).first()).toBeInViewport();

  await open(page, '/search');
  await page.getByRole('textbox', { name: /ابحث/ }).first().fill('أنت السلام ومنك السلام');
  const peace = dhikrById('prayer-peace')!.content;
  await page.getByRole('link', { name: peace.kind === 'text' ? peace.text : '', exact: true }).click();
  await expect(page.getByRole('button', { name: /^المصدر: صحيح مسلم ٥٩١/ }).filter({ visible: true }).first()).toBeInViewport();
});

test.describe('the counter on a dhikr\'s feed card', () => {
  test.use({ seed: { bookmarks: [{ id: 'dhikr:morning-evening-name', text: '', href: '', savedAt: 1 }] } });
  test('counts into the same count as its page, and the rest of the card opens that page', async ({ page }) => {
    await open(page, '/library');
    await page.getByRole('button', { name: /^عُدَّ مرة، ٠ من ٣$/ }).filter({ visible: true }).click();
    await expect(page).toHaveURL(/\/library/);
    await page.getByRole('button', { name: 'افتح الذكر في الأذكار' }).filter({ visible: true }).click();
    await expect(page.getByRole('button', { name: /^عُدَّ مرة، ١ من ٣،/ }).filter({ visible: true }).first()).toBeInViewport();
  });
});
