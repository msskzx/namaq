import { expect, open, swipePager, test } from './fixtures';
import { surahName } from '../../shared/quran/surahNames';
import { isCardBookmark } from '../../shared/bookmarkKind';

const stored = (page: import('@playwright/test').Page, key: string) => page.evaluate(name => localStorage.getItem(name), key);

test.describe('the first open', () => {
  test.use({ seed: { 'interests-asked': null } });

  test('walks from an ayah to the cards of what else is there by its lit things, a swipe and its button, then opens Home with the first picks and never comes back', async ({ page }) => {
    const heading = (name: string) => page.getByRole('heading', { name }).filter({ visible: true });
    const onward = page.getByRole('button', { name: /^تابع/ });
    await open(page, '/');
    await expect(heading('ابدأ من آية')).toBeInViewport();
    await page.getByRole('button', { name: 'المس الآية المضاءة.' }).click();
    await expect(heading('افهم معناها')).toBeInViewport();
    await swipePager(page, 0.6);
    await expect(heading('تعرّف إلى أبي بكر رضي الله عنه')).toBeInViewport();
    await swipePager(page, -0.6);
    await expect(heading('افهم معناها')).toBeInViewport();
    await page.getByRole('tab', { name: 'انظر أين الغار' }).click();
    await expect(heading('انظر أين الغار')).toBeInViewport();
    await page.getByRole('button', { name: 'في جبل ثور قرب مكة. المس مكة.' }).click();
    await page.mouse.click(220, 500);
    await expect(heading('وشاهد قصة الغار')).toBeInViewport();
    const hadith = page.getByText(/ثَالِثُهُمَا\.»$/).last();
    await expect(hadith).toBeAttached();
    // see R0030
    expect(await hadith.evaluate(words => {
      const text = words.getBoundingClientRect().height;
      const boxes: number[] = [];
      for (let box = words.parentElement; box && getComputedStyle(box).overflowY === 'visible'; box = box.parentElement) boxes.push(box.getBoundingClientRect().height);
      return boxes.filter(height => height < text);
    }), 'boxes shorter than the hadith').toEqual([]);
    await onward.last().click();
    await expect(heading('ستجد أيضًا')).toBeInViewport();
    await expect(page.getByRole('button', { name: 'تخطَّ' }).filter({ visible: true })).toHaveCount(0);
    await page.getByRole('button', { name: 'ابدأ', exact: true }).click();
    await expect(page.getByRole('radio', { name: 'لك', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'ما الذي تحفظه؟' })).toBeVisible();
    expect(await stored(page, 'interest-items')).toBeNull();
    await page.reload();
    await expect(page.getByRole('radio', { name: 'لك', exact: true })).toBeVisible();
    await expect(heading('ابدأ من آية')).toHaveCount(0);
  });

  test('the last page\'s cards move as soon as it opens, and a tap on them opens Home too', async ({ page }) => {
    await open(page, '/');
    await page.getByRole('tab', { name: 'ستجد أيضًا' }).click();
    const heading = page.getByRole('heading', { name: 'ستجد أيضًا' });
    await expect(heading).toBeInViewport();
    const name = 'عبد الله بن عتيك';
    const card = heading.locator(`xpath=ancestor::*[.//*[text()="${name}"]][1]`).getByText(name, { exact: true }).first();
    const at = () => Promise.all([card, heading].map(each => each.boundingBox())).then(([of, page]) => Math.round(page!.x - of!.x));
    const opened = await at();
    await expect.poll(at, { timeout: 1000 }).not.toBe(opened);
    await page.mouse.click(220, 640);
    await expect(page.getByRole('radio', { name: 'لك', exact: true })).toBeVisible();
  });

  test('«تخطَّ» opens Home at once', async ({ page }) => {
    await open(page, '/');
    await page.getByRole('button', { name: 'تخطَّ' }).filter({ visible: true }).click();
    await expect(page.getByRole('radio', { name: 'لك', exact: true })).toBeVisible();
    expect(await stored(page, 'interests-asked')).toBe('1');
  });
});

test.describe('the choices in settings, before anything is picked', () => {
  test.use({ seed: { 'interests-asked': null } });

  test('settings offer the first picks, everything, or one\'s own, for the feed and for what is memorized', async ({ page }) => {
    await open(page, '/settings');
    await page.getByRole('button', { name: /^اهتماماتي:/ }).click();
    await expect(page.getByRole('radio', { name: /^المقترح،/ })).toBeChecked();
    await expect(page.getByRole('button', { name: /^علوم القرآن،/ })).toHaveCount(0);
    await page.getByRole('radio', { name: /^كل شيء،/ }).click();
    expect(JSON.parse((await stored(page, 'interest-items'))!)).toContain('note-qiraat');
    await page.getByRole('radio', { name: /^أختار بنفسي، قسم/ }).click();
    await expect(page.getByRole('button', { name: /^علوم القرآن،/ })).toBeVisible();
    await page.getByRole('button', { name: /^ما أحفظه:/ }).click();
    await page.getByRole('radio', { name: /^جزء عمّ،/ }).click();
    expect(JSON.parse((await stored(page, 'memorized'))!)).toEqual({ unit: 'juz', picked: [30] });
    await page.getByRole('radio', { name: /^القرآن كله،/ }).click();
    expect(JSON.parse((await stored(page, 'memorized'))!)).toMatchObject({ all: true });
  });
});

test.describe('with two juz memorized', () => {
  test.use({ seed: { memorized: { unit: 'juz', picked: [29, 30] } } });

  test('the first surah needs confirmation before replacing saved juz selections', async ({ page }) => {
    await open(page, '/settings');
    await page.getByRole('button', { name: /^ما أحفظه:/ }).click();
    await page.getByRole('radio', { name: 'السور', exact: true }).click();
    const first = page.getByRole('checkbox', { name: surahName(1), exact: true });
    await first.click();
    await page.getByRole('button', { name: 'احتفظ باختياري', exact: true }).click();
    await expect(first).not.toBeChecked();
    expect(JSON.parse((await stored(page, 'memorized'))!)).toEqual({ unit: 'juz', picked: [29, 30] });
    await first.click();
    await page.getByRole('button', { name: 'استبدل', exact: true }).click();
    await expect(first).toBeChecked();
    expect(JSON.parse((await stored(page, 'memorized'))!)).toEqual({ unit: 'surah', picked: [1] });
    await page.getByRole('radio', { name: 'الأجزاء', exact: true }).click();
    await page.getByRole('checkbox', { name: 'الجزء ٢٩', exact: true }).click();
    await page.getByRole('button', { name: 'احتفظ باختياري', exact: true }).click();
    expect(JSON.parse((await stored(page, 'memorized'))!)).toEqual({ unit: 'surah', picked: [1] });
  });

  test('one\'s own list stays open whatever is ticked, and comes back after another answer', async ({ page }) => {
    const juz = (name: string) => page.getByRole('checkbox', { name, exact: true });
    await open(page, '/settings');
    await page.getByRole('button', { name: /^ما أحفظه:/ }).click();
    await juz('الجزء ٢٩').click();
    await expect(juz('الجزء ٣٠')).toBeChecked();
    await juz('الجزء ٢٨').click();
    await page.getByRole('radio', { name: /^القرآن كله،/ }).click();
    await expect(juz('الجزء ٣٠')).toHaveCount(0);
    await page.getByRole('radio', { name: /^أختار بنفسي،/ }).click();
    await expect(juz('الجزء ٢٨')).toBeChecked();
    expect(JSON.parse((await stored(page, 'memorized'))!)).toEqual({ unit: 'juz', picked: [28, 30] });
  });
});

test.describe('with balagha and the sira picked', () => {
  test.use({ seed: { interests: '["balagha","sira"]', 'interests-surprise': '0' } });

  test('a chip shows that interest\'s cards alone, and «لك» brings the mix back', async ({ page }) => {
    await open(page, '/');
    await page.getByRole('radio', { name: 'البلاغة', exact: true }).click();
    await expect(page.getByRole('radio', { name: 'البلاغة', exact: true })).toBeChecked();
    await expect(page.getByRole('button', { name: /^اقرأ .*، جزء اليوم$/ })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'احفظ البطاقة' }).first()).toBeAttached();
    await page.getByRole('radio', { name: 'لك', exact: true }).click();
    await expect(page.getByRole('button', { name: /^اقرأ .*، جزء اليوم$/ })).toBeAttached();
  });

  test('the buttons under a card save it and take an interest out, with undo', async ({ page }) => {
    await open(page, '/');
    await page.getByRole('radio', { name: 'البلاغة', exact: true }).click();
    const save = page.getByRole('button', { name: 'احفظ البطاقة' }).first();
    await save.scrollIntoViewIfNeeded();
    await save.click();
    const bookmarks = await stored(page, 'bookmarks');
    const ids = (JSON.parse(bookmarks ?? '[]') as { id: string }[]).map(b => b.id);
    expect(ids.some(isCardBookmark)).toBe(true);
    await page.getByRole('radio', { name: 'لك', exact: true }).click();
    const more = page.getByRole('button', { name: 'خيارات البطاقة' }).first();
    await more.scrollIntoViewIfNeeded();
    await more.click();
    const notMine = page.getByRole('button', { name: /ليس من اهتماماتي$/ });
    const name = (await notMine.getAttribute('aria-label'))!.match(/«(.+)»/)![1];
    await notMine.click();
    await expect(page.getByText(`أُزيل «${name}» من اهتماماتك`).first()).toBeVisible();
    await page.getByRole('button', { name: 'تراجع', exact: true }).first().click();
    await expect(page.getByText(`أُزيل «${name}» من اهتماماتك`)).toHaveCount(0);
  });

  test('settings show what is picked and change it', async ({ page }) => {
    await open(page, '/');
    await page.getByRole('button', { name: 'الإعدادات' }).click();
    const row = page.getByRole('button', { name: 'اهتماماتي: كل يوم، علوم اللغة العربية، السيرة والتاريخ' });
    await row.scrollIntoViewIfNeeded();
    await row.click();
    await page.getByRole('button', { name: /^علوم القرآن،/ }).click();
    await page.getByRole('checkbox', { name: 'من تفسير السعدي', exact: true }).click();
    expect(JSON.parse((await stored(page, 'interest-items'))!)).toContain('note-tafsir');
  });
});

test.describe('topics changed in the pencil on home', () => {
  test.use({ seed: { interests: '["tajwid"]', 'interests-surprise': '0' } });

  test('the feed that follows shows the new topic and not the old one', async ({ page }) => {
    await open(page, '/');
    await expect(page.getByRole('heading', { name: 'من تحفة الأطفال' }).first()).toBeVisible();
    await page.getByRole('button', { name: 'عدّل اهتماماتي' }).click();
    await page.getByRole('button', { name: /^علوم القرآن،/ }).click();
    await page.getByRole('checkbox', { name: 'من غريب القرآن', exact: true }).click();
    await page.getByRole('checkbox', { name: 'من تحفة الأطفال', exact: true }).click();
    await page.getByRole('button', { name: 'إغلاق', exact: true }).filter({ visible: true }).last().click();
    await expect(page.getByRole('heading', { name: /غريب القرآن/ }).first()).toBeVisible();
    await expect(page.getByRole('heading', { name: /تحفة الأطفال/ })).toHaveCount(0);
  });
});
