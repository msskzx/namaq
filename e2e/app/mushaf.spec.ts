import type { Page } from '@playwright/test';
import { closeSource, expect, longPress, menuTab, mushafAt, open, openSource, readerPage, reciteBarsHidden, stored, tab, tapOutside, test } from './fixtures';
import { surahName as S } from '../../shared/quran/surahNames';
import { mushafMarkOrder as drawn } from '../../shared/quran/quranText/markOrder';
import { bookUrl } from '../../shared/books';
import { dark, light, MUSHAF_FRAME } from '../../mobile/src/lib/palette';
import { QURAN_FONT } from '../../mobile/src/lib/fonts';
import { CARD_CAP_SHARE } from '../../shared/homeFeed';
import itqan from '../../shared/data/quran/itqanBalagha';
import { num } from '../../shared/quran/arabicNumber';
import { openContent } from '../phoneContent';
import { printedPages } from '../../shared/quran/quranData';
import { itqanAt, itqanCredit } from '../../shared/quran/itqanBalagha';

// Words are matched as the mushaf data writes them.
const HAMD = 'ٱلۡحَمۡدُ';
const IHDINA = 'ٱهۡدِنَا';
const LILLAH = 'لِلَّهِ';
const ALAMIN = 'ٱلۡعَٰلَمِينَ';
const RABB = 'رَبِّ';

const rgb = (hex: string) => `rgb(${[1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16)).join(', ')})`;

/** A one-finger swipe up the page, as touch events: the web export's pan gestures follow touches, not the mouse wheel. */
const swipeUp = async (page: Page, start = 0.75) => {
  const cdp = await page.context().newCDPSession(page);
  const { width, height } = page.viewportSize()!;
  const x = width / 2;
  const from = height * start;
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: from }] });
  for (let step = 1; step <= 12; step++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: from - step * height * 0.03 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
};
const pressWord = async (page: import('@playwright/test').Page, word: string) => {
  const target = page.getByText(word, { exact: true }).first();
  await expect(target).toBeVisible();
  // A press that lands while the page draws itself again is lost, so it is pressed again until the menu shows.
  await expect(async () => {
    await longPress(page, target);
    await expect(page.getByRole('toolbar')).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 15_000 });
};
/** The eye opens a start for this page; the other starts are behind «المزيد» (owner, 2026-12-31). */
const reciteFrom = async (page: Page, row?: RegExp, start: string | RegExp = 'ابدأ التسميع') => {
  await page.getByRole('button', { name: 'تسميع: أخفِ الآيات وأظهرها واحدة واحدة' }).click();
  if (row) {
    await page.getByRole('button', { name: 'المزيد من طرق التسميع' }).click();
    await page.getByRole('radio', { name: row }).click();
  }
  await page.getByRole('button', { name: start }).click();
  await expect(page.getByRole('button', { name: start })).toHaveCount(0);
};
/** The recite bar shows one button, «المزيد» and «أنهِ»; the rest open above them (owner, 2026-12-31). */
const moreRecite = (page: Page) => page.getByRole('button', { name: 'بقية أدوات التسميع', exact: true }).click();
/** «نسيت» and «احفظ» open a bubble over the button: the ayah, or the lit words (owner, 2026-11-19, 2026-12-05). */
const bubble = async (page: import('@playwright/test').Page, button: string, choice: string) => {
  await page.getByRole('button', { name: button, exact: true }).click();
  await page.getByRole('button', { name: choice, exact: true }).click();
};

// 2026-12-22: the pages either side were measured and drawn with the open page, so it waited for all three.
test.describe('opening at a page in the middle of the mushaf', () => {
  test.use({ seed: { 'reader-place': { page: 50 } } });
  test('the open page is drawn before the pages beside it are begun', async ({ page }) => {
    const tokens = (data: { items: object[] }) => data.items.flatMap(item => ('line' in item ? (item.line as (string | number)[]) : []));
    const onlyOn = (data: { items: object[] }, other: { items: object[] }) =>
      drawn(tokens(data).find((token, at, all) => typeof token === 'string' && typeof all[at + 1] === 'string' && !tokens(other).includes(token)) as string);
    await openContent();
    const [page50, page51] = printedPages().slice(49, 51);
    const here = onlyOn(page50, page51);
    const beside = onlyOn(page51, page50);
    await page.addInitScript(([here, beside]) => {
      const seen = window as unknown as { openPageFirst?: boolean };
      const holding = (word: string) => [...document.querySelectorAll('div')].filter(box => !box.childElementCount && box.textContent === word);
      const isDrawn = (box: Element | null): boolean => !box || (getComputedStyle(box).opacity !== '0' && isDrawn(box.parentElement));
      new MutationObserver(() => {
        if (seen.openPageFirst === undefined && holding(beside).length) seen.openPageFirst = holding(here).some(isDrawn);
      }).observe(document, { subtree: true, childList: true });
    }, [here, beside]);
    await open(page, '/read');
    await expect.poll(() => page.evaluate(() => (window as unknown as { openPageFirst?: boolean }).openPageFirst)).toBe(true);
  });
});

test('printed headings open their own list and the half-hizb opens at its own ayah', async ({ page }) => {
  await open(page, '/mushaf?at=18:32');
  const header = page.getByRole('button', { name: /^فهرس الأحزاب، نصف الحزب ٣٠/ });
  await expect(header).toBeVisible();
  await expect(page.getByRole('button', { name: 'فهرس السور والبحث' })).not.toBeInViewport();
  await header.click();
  await expect(page.getByRole('link', { name: /^نصف الحزب ٣٠، .* ٣٢، ص ٢٩٧، أنت هنا/ })).toBeInViewport();
  await page.getByText('الصفحات', { exact: true }).click();
  await page.getByPlaceholder('رقم الصفحة').fill('٢٩٨');
  await page.getByRole('link', { name: /^صفحة ٢٩٨،/ }).click();
  await expect(page.getByRole('button', { name: 'فهرس الصفحات، صفحة ٢٩٨' })).toBeInViewport();
  await expect(page.getByRole('button', { name: 'فهرس الأحزاب، الحزب ٣٠' })).toBeVisible();
});

test('a tap on an ayah shows the bars, the index finds a surah', async ({ page }) => {
  await open(page, '/read');
  await page.getByText(HAMD, { exact: true }).first().click();
  await page.getByRole('button', { name: 'فهرس السور والبحث' }).click();
  await page.getByLabel('ابحث عن سورة أو آية').fill('يس');
  await page.getByRole('link').filter({ hasText: `${S(36)}` }).first().click();
  await expect.poll(() => readerPage(page)).toBe(440);
});

// Owner, 2026-12-15: the mushaf's own settings open in a sheet over the page, the same rows as the settings page.
// Owner, 2026-12-16: in the mushaf the top and bottom bars slide away after a few idle seconds; a tap brings them
// back, and touching the page or a bar button starts the wait again.
test('the mushaf bars slide away when idle, a tap brings them back, and a touch restarts the wait', async ({ page }) => {
  await open(page, '/read');
  const index = page.getByRole('button', { name: 'فهرس السور والبحث' });
  await page.getByText(HAMD, { exact: true }).first().click();
  await expect(index).toBeInViewport();
  await page.waitForTimeout(2500);
  await page.getByRole('button', { name: /الفاصلة/ }).click();
  await page.waitForTimeout(2500);
  await expect(index).toBeInViewport();
  await expect.poll(async () => {
    const box = await index.boundingBox();
    return box ? box.y + box.height : 0;
  }, { timeout: 7000 }).toBeLessThanOrEqual(0);
  await expect(page.getByRole('tab', { name: 'القرآن', exact: true })).not.toBeInViewport();
  await page.getByText(HAMD, { exact: true }).first().click();
  await expect(index).toBeInViewport();
});

test('a look picked in the mushaf\'s own settings changes the page under them', async ({ page }) => {
  await open(page, '/read');
  const word = page.getByText(HAMD, { exact: true }).first();
  const ink = () => word.evaluate(element => getComputedStyle(element).color);
  await word.click();
  const before = await ink();
  await page.getByRole('button', { name: 'إعدادات المصحف' }).click();
  await page.getByRole('dialog').getByText('المظهر', { exact: true }).click();
  const looks = page.getByRole('radiogroup', { name: 'المظهر' }).getByRole('radio');
  await looks.last().click();
  await expect.poll(ink).not.toBe(before);
});

// Owner, 2026-12-25: the printed frame may take room from outside the text, never from inside it.
test.describe('the page look', () => {
  test.use({ seed: { 'reader-place': { page: 293, position: null } } });
  test('picked in the mushaf\'s settings, changes the frame and moves no word of the page', async ({ page }) => {
    await open(page, '/read');
    await page.getByText('قَيِّمٗا', { exact: true }).first().click();
    const frames = page.locator(`path[fill="${light.card}"][stroke="${MUSHAF_FRAME.light.vine}"]`);
    const places = () => page.evaluate(font => [...document.querySelectorAll('div, span')]
      .filter(node => node.childNodes[0]?.nodeType === Node.TEXT_NODE && getComputedStyle(node).fontFamily.includes(font))
      .map(node => { const { x, y, width, height } = node.getBoundingClientRect(); return [node.textContent, ...[x, y, width, height].map(Math.round)].join(' '); }), QURAN_FONT);
    const pick = async (name: string) => {
      await page.getByRole('button', { name: 'إعدادات المصحف' }).click();
      await page.getByRole('dialog').getByText('المظهر', { exact: true }).click();
      await page.getByRole('radiogroup', { name: 'شكل صفحة المصحف' }).getByRole('radio', { name }).click();
      await tapOutside(page);
      await expect(page.getByRole('dialog')).toHaveCount(0);
    };
    await expect(frames.first()).toBeAttached();
    const printed = await places();
    expect(printed.length).toBeGreaterThan(0);
    await pick('هادئ');
    await expect(frames).toHaveCount(0);
    expect(await places()).toEqual(printed);
    expect(await stored(page, 'mushaf-look')).toBe('calm');
  });
});

test('the tajweed switch colours the page under it, and starts off', async ({ page }) => {
  await open(page, '/read');
  await page.getByText(IHDINA, { exact: true }).first().click();
  const madd = page.getByText('\u0627\u0653', { exact: true }).and(page.locator(':not([role="dialog"] *)'));
  await page.getByRole('button', { name: 'إعدادات المصحف' }).click();
  await page.getByRole('dialog').getByText('ألوان التجويد', { exact: true }).click();
  await expect(madd).toHaveCount(0);
  await page.getByRole('switch', { name: 'لوّن أحكام التجويد في الآيات' }).click();
  await expect(madd.first()).toHaveCSS('color', rgb(light.tajweed.lazim));
});

// Owner, 2026-12-02: the current item in a list is marked one way app-wide, a soft rose band with an accent edge.
test.describe('reading Yasin', () => {
  test.use({ seed: { 'reader-place': { page: 440, position: null } } });

  test('the index opens on the surah the reader is in, marked with the band and said as «أنت هنا»', async ({ page }) => {
    await open(page, '/read');
    const index = page.getByRole('button', { name: 'فهرس السور والبحث' });
    await page.getByText('إِنَّكَ', { exact: true }).first().click();
    await index.click();
    const here = page.getByRole('link', { name: /، أنت هنا$/ });
    await expect(here).toHaveCount(1);
    await expect(here).toHaveAccessibleName(new RegExp(`^${S(36)}، ص ٤٤٠`));
    await expect(here).toBeInViewport();
    expect(await here.evaluate(el => getComputedStyle(el).borderRightColor)).not.toBe('rgba(0, 0, 0, 0)');
  });
});

async function openIndex(page: Page) {
  const index = page.getByRole('button', { name: 'فهرس السور والبحث' });
  await expect(async () => {
    if (!await index.evaluate(el => el.getBoundingClientRect().top >= 0)) await page.mouse.click(220, 500);
    await index.click({ timeout: 1500 });
  }).toPass({ timeout: 15_000 });
}

// Owner, 2026-12-23: the index has a way back to the فاصلة, wherever the reader has gone since.
test.describe('the فاصلة in the index', () => {
  test.use({ seed: { 'reader-place': { page: 440, position: null }, 'reading-fasila': { quran: { key: '18:1', page: 293 } } } });

  test('takes the reader back to its page, and is not offered on that page', async ({ page }) => {
    await open(page, '/read');
    const index = page.getByRole('button', { name: 'فهرس السور والبحث' });
    const back = page.getByRole('dialog').getByRole('button', { name: `عد إلى فاصلتك، ${S(18)} ١`, exact: true });
    await page.getByText('إِنَّكَ', { exact: true }).first().click();
    await index.click();
    await back.click();
    await expect.poll(() => readerPage(page)).toBe(293);
    await expect(back).toHaveCount(0);
    await openIndex(page);
    await expect(page.getByRole('link', { name: /، أنت هنا$/ })).toHaveAccessibleName(new RegExp(`^${S(18)}،`));
    await expect(back).toHaveCount(0);
  });
});

// Owner, 2026-12-30: the index leads to the memorizing page too, beside the فاصلة.
test.describe('the memorizing place in the index', () => {
  test.use({ seed: { 'reader-place': { page: 574, position: null }, 'memorize-page': 485 } });

  test('opens the memorizing page and leaves the reading place', async ({ page }) => {
    await open(page, '/read');
    await openIndex(page);
    const memorizing = page.getByRole('dialog').getByRole('button', { name: `تابع الحفظ، سورة ${S(42)}، ص ٤٨٥`, exact: true });
    await memorizing.click();
    await expect.poll(() => readerPage(page)).toBe(485);
    await expect(memorizing).toHaveCount(0);
    expect(await stored<{ reading: number }>(page, 'reader-place')).toMatchObject({ page: 485, reading: 574 });
  });
});

test.describe('looking up an ayah during a recitation', () => {
  test.use({ seed: { 'reader-place': { page: 293, position: { start: '18:1', shown: null, words: 0 } }, 'memorize-page': 485 } });

  test('a lookup turn leaves both the active recitation and a different memorization page intact', async ({ page }) => {
    await open(page, '/mushaf?at=18:40');
    await expect(page.getByRole('button', { name: 'فهرس السور والبحث' })).toBeVisible();
    await page.keyboard.press('ArrowLeft');
    await expect.poll(() => stored(page, 'reader-place')).toMatchObject({ page: 293, reading: 299, position: { start: '18:1' } });
    await open(page, '/read');
    await expect(page.getByRole('toolbar', { name: 'أدوات التسميع' })).toBeVisible();
    expect(await stored(page, 'memorize-page')).toBe(485);
  });
});

test('the index lists every ayah a search finds', async ({ page }) => {
  await open(page, '/read');
  await page.getByText(HAMD, { exact: true }).first().click();
  await page.getByRole('button', { name: 'فهرس السور والبحث' }).click();
  await page.getByLabel('ابحث عن سورة أو آية').fill('يا أيها الذين آمنوا');
  await expect(page.getByText('٩٠ آية', { exact: true })).toBeVisible();
  const last = page.getByRole('link').filter({ hasText: `${S(66)} ٨` });
  await page.getByRole('link').filter({ hasText: `${S(2)} ١٠٤` }).hover();
  await expect(async () => {
    await page.mouse.wheel(0, 4000);
    await expect(last).toBeVisible({ timeout: 500 });
  }).toPass({ timeout: 20_000 });
  await last.click();
  await expect.poll(() => readerPage(page)).toBe(561);
});

test('the ayah number offers save, confirms and undoes without moving the fasila', async ({ page }) => {
  await open(page, '/read');
  const end = page.getByRole('button', { name: 'خيارات حفظ الآية ٢ من السورة ١', exact: true });
  await end.click();
  const ids = async () => (await stored<{ id: string }[]>(page, 'bookmarks'))?.map(item => item.id) ?? [];
  expect(await ids()).toEqual([]);
  await page.getByRole('button', { name: /^احفظ الآية،/ }).click();
  await expect.poll(ids).toEqual(['ayah:1:2']);
  await page.getByRole('button', { name: /^تراجع،/ }).click();
  await expect.poll(ids).toEqual([]);
  expect(await stored(page, 'reading-fasila')).toBeFalsy();
});

test('a long press saves an ayah', async ({ page }) => {
  await open(page, '/read');
  await pressWord(page, HAMD);
  await expect(page.getByRole('toolbar', { name: 'الآية ٢ من السورة ١' })).toBeVisible();
  await bubble(page, 'احفظ: الآية أو ما أضاءته', 'احفظ الآية');
  await expect.poll(async () => (await stored<{ id: string }[]>(page, 'bookmarks'))?.map(b => b.id)).toContain('ayah:1:2');
});

// Owner, 2026-12-05: «احفظ» takes a word, a few words or the ayah, the same way «نسيت» does; saved = green.
test('«احفظ» saves the lit word on its own, and the same choice takes it off', async ({ page }) => {
  await open(page, '/read');
  await pressWord(page, HAMD);
  await bubble(page, 'احفظ: الآية أو ما أضاءته', `احفظ «${HAMD}»`);
  await expect.poll(async () => (await stored<{ id: string; text: string }[]>(page, 'bookmarks'))?.map(b => [b.id, b.text])).toEqual([['ayah:1:2:0-0', HAMD]]);
  await pressWord(page, HAMD);
  await bubble(page, 'احفظ: الآية أو ما أضاءته', `أزل «${HAMD}» من المحفوظات`);
  await expect.poll(() => stored(page, 'bookmarks')).toEqual([]);
});

test('a reflection note is written from the long-press menu', async ({ page }) => {
  await open(page, '/read');
  await pressWord(page, HAMD);
  await page.getByRole('button', { name: 'دوّن عن الآية' }).click();
  await page.getByLabel('تأملك في هذه الآية').fill('الحمد كله لله');
  await expect.poll(async () => (await stored<Record<string, { text: string }>>(page, 'ayah-notes'))?.['1:2']?.text).toBe('الحمد كله لله');
});

test('the trees sheet holds the branches cards, opening as the matrix with their own tree switch, and opens the ayah\'s trees', async ({ page }) => {
  await open(page, '/read');
  await pressWord(page, HAMD);
  await menuTab(page, 'المتشابهات').click();
  await page.getByRole('button', { name: 'عرض الشجرة' }).first().click();
  await expect(page.getByRole('button', { name: 'عرض المصفوفة' }).first()).toBeVisible();
  await page.getByRole('button', { name: /افتح في المتشابهات/ }).click();
  await expect(page).toHaveURL(/\/branches/);
  // The ayah's tree (الفاتحة ٢ with الصافات ١٨٢) opens in the full list, not in the saved trees, as the matrix.
  await expect(page.getByRole('button', { name: new RegExp(`^قراءة ${S(37)} `) }).first()).toBeVisible();
  await expect.poll(async () => (await stored<{ saved: boolean }>(page, 'branches-list'))?.saved).toBe(false);
});

test('the compare preview sheet opens the compare card', async ({ page }) => {
  await open(page, '/read');
  await pressWord(page, IHDINA);
  await menuTab(page, 'المقارنة').click();
  // The sheet draws the compare page's own card (owner, 2026-12-03), opened by its «افتح».
  await expect(page.getByRole('button', { name: 'افتحها في المقارنة', exact: true }).first()).toBeVisible();
  await page.getByRole('button', { name: 'افتحها في المقارنة', exact: true }).first().click();
  await expect(page).toHaveURL(/\/compare/);
});

test('the tafsir sheet shows al-Sa\'di\'s passage for the ayah\'s run, with its page', async ({ page }) => {
  await open(page, '/read');
  await pressWord(page, HAMD);
  await menuTab(page, 'التفسير').click();
  await expect(page.getByRole('heading', { name: `${S(1)} ٢`, exact: true })).toBeVisible();
  await expect(page.getByText('الآيات ١–٧', { exact: true })).toBeVisible();
  await expect(page.getByText('هو المألوه المعبود', { exact: false })).toBeVisible();
  await openSource(page);
  await expect(page.getByText('تيسير الكريم الرحمن للسعدي، ص ٣٩', { exact: false })).toBeVisible();
  await expect(page.getByRole('link', { name: 'مرجع خارجي، ص ٣٩، الموسوعة القرآنية', exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'في التطبيق، ص ٣٩', exact: true }).click();
  await expect(page).toHaveURL(/\/book\?id=sadi/);
});

test('a word\'s i\'rab shows its short line, and al-\'Ukbari once his book is downloaded', async ({ page }) => {
  await page.route(bookUrl('ukbari'), route => route.fulfill({
    json: { source: { version: '2026-08-10', book: 309 }, entries: [[1, 2, 0, 0, 4, 'قَوْلُهُ تَعَالَى: ﴿الْحَمْدُ﴾ : مُبْتَدَأٌ.']] },
  }));
  await open(page, '/read');
  await pressWord(page, HAMD);
  await menuTab(page, 'الإعراب').click();
  await expect(page.getByRole('heading', { name: `${S(1)} ٢` })).toBeVisible();
  await expect(page.getByRole('tab', { name: HAMD })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByText(/اسم مرفوع/).first()).toBeVisible();
  await page.getByRole('button', { name: 'نزّل التبيان في إعراب القرآن' }).click();
  for (const way of ['في التطبيق', 'مرجع خارجي']) await expect(page.getByRole('link', { name: new RegExp(`^${way}، التبيان في إعراب القرآن للعكبري، ص ٤`) })).toBeVisible();
  await expect.poll(() => stored<string[]>(page, 'books-saved')).toEqual(['ukbari']);
  // Another word of the ayah: its own line, and where he says nothing, nothing of his and no line of ours saying so
  // (owner, 2026-12-05: the app adds no words about the book).
  await page.getByRole('tablist', { name: 'كلمات الآية' }).getByRole('tab').nth(1).click();
  await expect(page.getByRole('link', { name: /التبيان في إعراب القرآن للعكبري/ })).toHaveCount(0);
  await expect(page.getByText(/العكبري/)).toHaveCount(0);
});

test('a word\'s meaning shows al-Raghib\'s article on its root, and Ibn Qutaybah on another word picked in the ayah', async ({ page }) => {
  await open(page, '/read');
  await pressWord(page, HAMD);
  await menuTab(page, 'المعنى').click();
  await expect(page.getByRole('heading', { name: `${S(1)} ٢` })).toBeVisible();
  // Ibn Qutaybah explains «ٱلۡعَٰلَمِينَ» in this ayah, not the pressed word, so only al-Raghib's root article shows under it.
  await expect(page.getByText(/الثناء عليه بالفضيلة/).first()).toBeVisible();
  await expect(page.getByText('غريب القرآن لابن قتيبة', { exact: true })).toHaveCount(0);
  await openSource(page);
  await expect(page.getByText('المفردات للراغب، ص ٢٥٦')).toBeVisible();
  await closeSource(page);
  await page.getByRole('tablist', { name: 'كلمات الآية' }).getByRole('tab', { name: /عَٰلَمِينَ/ }).click();
  await expect(page.getByText(/أصناف الخلق/).first()).toBeVisible();
  await openSource(page);
  await expect(page.getByText('غريب القرآن لابن قتيبة، ص ٣٨')).toBeVisible();
});

test('an ayah\'s balagha shows al-Suyuti\'s paragraphs, then al-Zamakhshari\'s passage once al-Kashshaf is downloaded', async ({ page }) => {
  const text = 'قوله ﴿الْحَمْدُ لِلَّهِ﴾ كلام. وفيه استعارة في ﴿الْحَمْدُ﴾. آخر.';
  await page.route(bookUrl('kashshaf'), route => route.fulfill({
    json: { source: { version: '2026-08-10', book: 346, from: '' }, entries: [[1, 1, 7, 1, 8, 9, text, [[text.indexOf('وفيه'), text.indexOf('آخر') - 1, 0, 2, 0, 0]]]] },
  }));
  await open(page, '/read');
  await pressWord(page, HAMD);
  await menuTab(page, 'البلاغة').click();
  await expect(page.getByRole('heading', { name: `${S(1)} ٢` })).toBeVisible();
  await expect(page.getByRole('tab', { name: 'الإتقان للسيوطي' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByText(drawn('«الصِّفَةُ»'), { exact: false }).first()).toBeVisible();
  await openSource(page);
  // The first source line is the first paragraph's: its part and page.
  await expect(page.getByText(itqanCredit(itqanAt(itqan, '1:2')[0]), { exact: true })).toBeVisible();
  await closeSource(page);
  // His «الحمد لله» names no ayah: the paragraph says so and lists every ayah the quote fits.
  await page.getByRole('button', { name: 'مواضع الشاهد في القرآن: ٦، ولم يعيّن السيوطي أحدها' }).click();
  await expect(page.getByRole('button', { name: `افتح ${S(6)} ٤٥ في المصحف` })).toBeVisible();
  if (process.env.E2E_SHOTS) { await page.emulateMedia({ colorScheme: 'dark' }); await page.waitForTimeout(500); await page.screenshot({ path: `${process.env.E2E_SHOTS}/itqan-places.png` }); await page.emulateMedia({ colorScheme: 'light' }); }
  await page.getByRole('tab', { name: 'الكشاف للزمخشري' }).click();
  await page.getByRole('button', { name: 'نزّل الكشاف عن حقائق التنزيل' }).click();
  await expect(page.getByRole('button', { name: 'الاستعارة، أضئ جملته في كلام الزمخشري' })).toBeVisible();
  await expect(page.getByText('«الاستعارة»', { exact: false })).toHaveCount(0);
  await openSource(page);
  await expect(page.getByText('الكشاف للزمخشري ١/٨–٩')).toBeVisible();
  await expect.poll(() => stored<string[]>(page, 'books-saved')).toEqual(['kashshaf']);
});

// A paragraph stops at the card cap (owner, 2026-12-18), but on 37:86 al-Suyuti quotes the ayah near the paragraph's end,
// where the fade would hide it, so that paragraph is drawn whole.
test('al-Suyuti\'s long paragraph is drawn whole when the fade would hide the ayah it is shown for', async ({ page }) => {
  await open(page, '/mushaf?at=37:86');
  await pressWord(page, 'أَئِفۡكًا');
  await menuTab(page, 'البلاغة').click();
  const late = page.locator('[data-testid="feed-card"][id^="opened-"]').filter({ hasText: drawn('آلِهَةً دُونَ اللَّهِ تُرِيدُونَ') }).filter({ hasText: drawn('فِي الْحَصْرِ وَالِاخْتِصَاصِ') });
  await expect(late).toHaveCount(1);
  expect((await late.boundingBox())!.height).toBeGreaterThan(page.viewportSize()!.height * CARD_CAP_SHARE);
});

// Owner, 2026-12-22: al-Itqan is read whole in the book reader. His paragraphs in the sheet need no download; the book does.
test('al-Suyuti\'s paragraph opens his book: the library offers it, and once downloaded the reader stands at the paragraph', async ({ page }) => {
  await page.route(bookUrl('itqan'), route => route.fulfill({ path: 'data/books/itqan.json' }));
  await open(page, '/read');
  await pressWord(page, HAMD);
  await menuTab(page, 'البلاغة').click();
  await page.getByRole('link', { name: 'اقرأ في الكتاب' }).first().click();
  await expect(page).toHaveURL(/\/book/);
  await page.getByRole('button', { name: 'نزّل الإتقان في علوم القرآن' }).click();
  const { part, pages: [first], text } = itqanAt(itqan, '1:2').find(paragraph => paragraph.places === 1)!;
  await expect(page.getByText(`${num(part)}/${num(first)}`, { exact: true }).first()).toBeAttached();
  await expect(page.getByText(drawn(text.slice(0, 20)), { exact: false }).first()).toBeInViewport();
  await page.getByText(drawn(text.slice(0, 20)), { exact: false }).first().hover();
  await page.mouse.wheel(0, -200);
  await page.getByRole('button', { name: 'فهرس الكتاب ومحفوظاته' }).click();
  await page.getByRole('link', { name: /^النَّوْعُ الثَّمَانُونَ: فِي طَبَقَاتِ الْمُفَسِّرِينَ، / }).click();
  await expect(page.getByText(drawn('فِي طَبَقَاتِ الْمُفَسِّرِينَ'), { exact: false }).first()).toBeInViewport();
});

test('a place al-Suyuti\'s quote fits opens in the mushaf', async ({ page }) => {
  await open(page, '/read');
  await pressWord(page, HAMD);
  await menuTab(page, 'البلاغة').click();
  await page.getByRole('button', { name: 'مواضع الشاهد في القرآن: ٦، ولم يعيّن السيوطي أحدها' }).click();
  await page.getByRole('button', { name: `افتح ${S(6)} ٤٥ في المصحف` }).click();
  await mushafAt(page, '6:45', 133);
});

test.describe('a removed default tafsir', () => {
  test.use({ seed: { 'books-hidden': ['sadi'] } });

  test('the tafsir sheet offers it back, and it works at once', async ({ page }) => {
    await open(page, '/read');
    await pressWord(page, HAMD);
    await menuTab(page, 'التفسير').click();
    await expect(page.getByText('لم تبقِ تفسيرًا على هاتفك', { exact: false })).toBeVisible();
    await page.getByRole('button', { name: 'أعد تيسير الكريم الرحمن' }).click();
    await expect(page.getByText('هو المألوه المعبود', { exact: false })).toBeVisible();
    await expect.poll(() => stored<string[]>(page, 'books-hidden')).toEqual([]);
  });
});

test.describe('surah topics', () => {
  test.use({ seed: { 'reader-place': { page: 582 } } });

  test('an ayah\'s buttons open the surah\'s topics with al-Biqa\'i\'s aim, and a section jumps there', async ({ page }) => {
    await open(page, '/read');
    await pressWord(page, 'عَنِ');
    await menuTab(page, 'الموضوعات').click();
    await expect(page.getByText(/^مقصودها الدلالة على أن يوم القيامة/)).toBeVisible();
    await expect(page.getByText('التفسير الموضوعي لسور القرآن الكريم، جامعة الشارقة، ج ٩ ص ٤')).toBeVisible();
    await page.getByRole('button', { name: /^٤\. جزاء المتقين/ }).click();
    await expect.poll(() => readerPage(page)).toBe(583);
  });

  test('a piece of the strip over the sections jumps to its section, as its row does (owner, 2026-12-04: it looks like a button)', async ({ page }) => {
    await open(page, '/read');
    await pressWord(page, 'عَنِ');
    await menuTab(page, 'الموضوعات').click();
    await page.getByTestId('piece-strip').getByText('٤', { exact: true }).click();
    await expect.poll(() => readerPage(page)).toBe(583);
  });
});

test('a word long press shows where else it comes', async ({ page }) => {
  await open(page, '/read');
  await pressWord(page, HAMD);
  await menuTab(page, 'المواضع').click();
  await expect(page.getByRole('button', { name: /^افتح .* في المصحف$/ }).first()).toBeVisible();
});

// Owner, 2026-12-23: the word, its count and its surah strip stayed fixed over the places and left little room to read them.
test('a word\'s places scroll with everything over them, and only the sheet\'s row of sections stays', async ({ page }) => {
  await open(page, '/read');
  await pressWord(page, HAMD);
  await menuTab(page, 'المواضع').click();
  const count = page.getByText(/^ترد في القرآن /).filter({ visible: true }).first();
  const sections = page.getByRole('tab', { name: 'المواضع', exact: true }).filter({ visible: true }).first();
  await expect(count).toBeInViewport();
  await sections.click({ trial: true });
  const at = (await sections.boundingBox())!.y;
  await expect(async () => {
    await swipeUp(page);
    await expect(count).not.toBeInViewport({ timeout: 500 });
  }).toPass({ timeout: 10_000 });
  expect((await sections.boundingBox())!.y).toBe(at);
});

test.describe('the write quiz', () => {
  test.use({ seed: { 'reader-write': true, 'reader-place': { page: 1, position: { start: '1:1', shown: null, words: 0 } } } });

  test('typed words fill the boxes of the ayah in place', async ({ page }) => {
    await open(page, '/read');
    const written = page.getByRole('button', { name: /^كلمة مكتوبة:/ });
    await expect(page.getByRole('button', { name: 'اكتب هذه الكلمة' }).first()).toBeVisible();
    await page.getByLabel('اكتب الكلمة').focus();
    // A box takes as many letters as its word has, then the next box takes the typing.
    await page.keyboard.type('بسم', { delay: 20 });
    await expect(written).toHaveCount(1);
    await page.keyboard.type('اللهالرحمنالرحيم', { delay: 20 });
    await expect(written).toHaveCount(4);
    await expect(written.first()).toHaveAccessibleName('كلمة مكتوبة: بسم');
  });

  test('a wrong word keeps what was typed above it and puts the ayah on the forgotten shelf', async ({ page }) => {
    await open(page, '/read');
    await expect(page.getByRole('button', { name: 'اكتب هذه الكلمة' }).first()).toBeVisible();
    await page.getByLabel('اكتب الكلمة').focus();
    // A space ends a word whose box takes more letters than were typed.
    await page.keyboard.type('بساالله', { delay: 20 });
    await page.keyboard.type('الرحمن الرحيم', { delay: 20 });
    await expect(page.getByLabel('كتبت: بسا')).toBeVisible();
    await expect.poll(async () => Object.keys((await stored<object>(page, 'ayah-forgot')) ?? {})).toContain('1:1');
  });
});

test.describe('the write quiz on a long word', () => {
  test.use({ seed: { 'reader-write': true, 'reader-place': { page: 483, position: { start: '42:5', shown: null, words: 0 } } } });

  test('a typed word shows whole inside its box, even letters wider than the word', async ({ page }) => {
    await open(page, '/read');
    await expect(page.getByRole('button', { name: 'اكتب هذه الكلمة' }).first()).toBeVisible();
    await page.getByLabel('اكتب الكلمة').focus();
    await page.keyboard.type(['تكاد', 'السماوات', 'يتفطرن', 'من', 'فوقهن', 'والملائكة', 'يسبحون', 'بحمد', 'ربهم', 'ويستغفرون', 'لمن', 'في', 'سمسمس'].join(''), { delay: 10 });
    const written = page.getByRole('button', { name: /^كلمة مكتوبة:/ });
    await expect(written.last()).toHaveAccessibleName('كلمة مكتوبة: سمسمس');
    if (process.env.E2E_SHOTS) for (const scheme of ['dark', 'light'] as const) { await page.emulateMedia({ colorScheme: scheme }); await page.waitForTimeout(500); await page.screenshot({ path: `${process.env.E2E_SHOTS}/typed-words-${scheme}.png` }); }
    for (const box of await written.all()) {
      const typed = (await box.getAttribute('aria-label'))!.replace('كلمة مكتوبة: ', '');
      const frame = (await box.boundingBox())!;
      const drawn = await box.getByText(typed, { exact: true }).last().evaluate(el => {
        const range = document.createRange();
        range.selectNodeContents(el);
        return { ...(range.getBoundingClientRect().toJSON() as DOMRect), cut: el.scrollWidth > el.clientWidth };
      });
      expect(drawn.cut, typed).toBe(false);
      expect(drawn.left, typed).toBeGreaterThanOrEqual(frame.x);
      expect(drawn.right, typed).toBeLessThanOrEqual(frame.x + frame.width);
    }
  });
});

test.describe('listening', () => {
  // The range plays round without end, so the bar stays while the test works with it.
  test.use({ seed: { 'listen-plan': { eachAyah: 1, rangeTimes: 0, pause: 'none', speed: 1 } } });
test('listening starts from a long press, and its sheet keeps the repeats and the reciter', async ({ page }) => {
  // The recitations are not fetched in the test: every ayah plays a second of silence.
  const silence = await import('node:fs').then(fs => fs.readFileSync('mobile/assets/silence.mp3'));
  await page.route(/\.mp3($|\?)/, route => route.fulfill({ body: silence, contentType: 'audio/mpeg' }));
  await open(page, '/read');
  await pressWord(page, HAMD);
  await page.getByRole('button', { name: 'استمع من هذه الآية' }).click();
  const bar = page.getByRole('toolbar', { name: 'الاستماع' });
  await expect(bar).toBeVisible();
  await expect(bar.getByRole('button', { name: new RegExp(`^${S(1)} [٢-٧]،`) })).toBeVisible();
  await bar.getByRole('button', { name: 'التكرار والقارئ' }).click();
  await page.getByRole('button', { name: '٣', exact: true }).first().click();
  await expect.poll(async () => (await stored<{ eachAyah: number }>(page, 'listen-plan'))?.eachAyah).toBe(3);
  await page.getByRole('button', { name: 'القارئ والتنزيل' }).click();
  await page.getByRole('radio', { name: /الحصري \(المعلّم\)/ }).click();
  await expect.poll(() => stored<number>(page, 'reciter')).toBe(12);
  await tapOutside(page);
  await page.getByRole('button', { name: 'أوقف الاستماع' }).click();
  await expect(bar).toBeHidden();
});
});

// Owner 2026-12-15: a choice from the menu pops its bulb and closes the menu, so the rose band shows at once.
test('«نسيت» marks the lit word or the whole ayah in its place, and closes the menu', async ({ page }) => {
  await open(page, '/read');
  await pressWord(page, HAMD);
  await bubble(page, 'نسيت: الآية أو ما أضاءته', `نسيت «${HAMD}»`);
  await expect.poll(() => stored(page, 'ayah-forgot')).toEqual({ '1:2:0': { forgot: 1, at: expect.any(Number) } });
  await expect(page.getByRole('toolbar')).toHaveCount(0);
  await pressWord(page, HAMD);
  await bubble(page, 'نسيت: الآية أو ما أضاءته', 'نسيت الآية');
  await expect.poll(async () => Object.keys((await stored<object>(page, 'ayah-forgot')) ?? {}).sort()).toEqual(['1:2']);
  // Owner, 2026-12-31: one record per ayah, so taking it off leaves nothing behind.
  await pressWord(page, HAMD);
  await bubble(page, 'نسيت: الآية أو ما أضاءته', `تذكّرت «${HAMD}»`);
  await expect.poll(async () => Object.keys((await stored<object>(page, 'ayah-forgot')) ?? {})).toEqual([]);
});

test('«انسخ» copies the whole ayah with its place, even with a word lit', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await open(page, '/read');
  await pressWord(page, HAMD);
  await page.getByRole('button', { name: 'انسخ الآية', exact: true }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(`«${HAMD} ${LILLAH} ${RABB} ${ALAMIN}»\n${S(1)} ٢`);
});

test('the first tap on an ayah shows a hand holding it, and holding the ayah puts the hand away for good', async ({ page }) => {
  await open(page, '/read');
  const word = page.getByText(HAMD, { exact: true }).first();
  const hand = page.getByLabel('أطِل الضغط على الآية لتظهر أزرارها.');
  await expect(word).toBeVisible();
  await word.click();
  await expect(hand).toBeVisible();
  await longPress(page, word);
  await expect.poll(() => stored(page, 'hints-seen')).toContain('hold');
  await expect(hand).toHaveCount(0);
});

test('dragging after a long press selects several words, and «نسيت» marks each one', async ({ page }) => {
  await open(page, '/read');
  // From the first word to the third, right to left.
  const phrase = `${HAMD} ${LILLAH} ${RABB}`;
  const from = page.getByText(HAMD, { exact: true }).first();
  const to = page.getByText(RABB, { exact: true }).first();
  await expect(to).toBeVisible();
  await expect(async () => {
    const a = (await from.boundingBox())!, b = (await to.boundingBox())!;
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(900);
    for (let step = 1; step <= 6; step++) await page.mouse.move(a.x + a.width / 2 + ((b.x + b.width / 2) - (a.x + a.width / 2)) * step / 6, a.y + a.height / 2, { steps: 2 });
    await page.mouse.up();
    // The words' places are searched as one phrase.
    await expect(page.getByRole('button', { name: `مواضع «${phrase}» في القرآن`, exact: true })).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 15_000 });
  await bubble(page, 'نسيت: الآية أو ما أضاءته', `نسيت «${phrase}»`);
  await expect.poll(async () => Object.keys((await stored<object>(page, 'ayah-forgot')) ?? {}).sort()).toEqual(['1:2:0', '1:2:1', '1:2:2']);
});

test.describe('revealing words in recite mode', () => {
  test.use({ seed: { 'reader-place': { page: 1, position: { start: '1:2', shown: null, words: 0 } } } });
  const watchVeils = (page: Page) => page.evaluate(() => {
    const seen = window as unknown as { veils: number };
    seen.veils = 0;
    new MutationObserver(() => { seen.veils = Math.max(seen.veils, document.querySelectorAll('[data-testid="reveal-veil"]').length); })
      .observe(document.body, { childList: true, subtree: true });
  });
  const veilsSeen = (page: Page) => page.evaluate(() => (window as unknown as { veils: number }).veils);
  const shownAyah = async (page: Page) => (await stored<{ position: { shown: string | null } }>(page, 'reader-place'))?.position.shown;

  // Owner, 2026-12-04: a revealed word emerges from its veil; words already shown never fade.
  test('only words revealed by a step fade in, and the fade ends', async ({ page }) => {
    await open(page, '/read');
    await expect(page.getByRole('button', { name: 'أظهر الآية التالية' })).toBeVisible();
    await expect(page.getByTestId('reveal-veil')).toHaveCount(0);
    await watchVeils(page);
    await page.getByRole('button', { name: 'أظهر الآية التالية' }).click();
    await expect.poll(() => shownAyah(page)).toBe('1:2');
    await expect.poll(() => veilsSeen(page)).toBeGreaterThan(0);
    await expect(page.getByTestId('reveal-veil')).toHaveCount(0);
  });

  test('with Reduce Motion the words appear at once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, '/read');
    await expect(page.getByRole('button', { name: 'أظهر الآية التالية' })).toBeVisible();
    await watchVeils(page);
    await page.getByRole('button', { name: 'أظهر الآية التالية' }).click();
    await expect.poll(() => shownAyah(page)).toBe('1:2');
    expect(await veilsSeen(page)).toBe(0);
  });
});

// Owner, 2026-12-05: the page's signs stay in recite mode; only the words hide.
for (const { page: at, start, sign, word } of [
  { page: 5, start: '2:25', sign: '۞', word: 'إِنَّ' },
  { page: 293, start: '17:105', sign: '۩', word: 'خُشُوعٗا' },
]) {
  test.describe(`the ${sign} sign in recite mode`, () => {
    test.use({ seed: { 'reader-place': { page: at, position: { start, shown: null, words: 0 } } } });
    test('stays on the page while the words around it are hidden', async ({ page }) => {
      await open(page, '/read');
      await expect(page.getByRole('button', { name: 'أظهر الآية التالية' })).toBeVisible();
      const inked = (text: string) => page.evaluate(wanted => [...document.querySelectorAll('div, span')]
        .filter(node => [...node.childNodes].some(child => child.nodeType === Node.TEXT_NODE && child.textContent?.includes(wanted)))
        .filter(node => getComputedStyle(node).color !== 'rgba(0, 0, 0, 0)').length, text);
      await expect.poll(() => inked(sign)).toBe(1);
      expect(await inked(word)).toBe(0);
      if (process.env.SIGN_SCREENSHOTS) await page.screenshot({ path: `${process.env.SIGN_SCREENSHOTS}/recite-${at}.png` });
    });
  });
}

// Owner, 2026-12-16: the surah number in its header band stays in recite mode, like the ayah numbers, so the
// reader knows which surah is coming; the surah's name stays hidden.
test.describe('the surah number in recite mode', () => {
  test.use({ seed: { 'reader-place': { page: 293, position: { start: '18:1', shown: null, words: 0 } } } });
  test('stays on the page while the surah name is hidden', async ({ page }) => {
    await open(page, '/read');
    await expect(page.getByRole('button', { name: 'أظهر الآية التالية' })).toBeVisible();
    const inked = (text: string) => page.evaluate(wanted => [...document.querySelectorAll('div, span')]
      .filter(node => [...node.childNodes].some(child => child.nodeType === Node.TEXT_NODE && child.textContent?.trim() === wanted))
      .filter(node => getComputedStyle(node).color !== 'rgba(0, 0, 0, 0)').length, text);
    await expect.poll(() => inked('١٨')).toBeGreaterThan(0);
    expect(await inked(`سورة ${S(18)}`)).toBe(0);
  });
});

// Owner 2026-12-15 (his phone, Dukhan 44:17): a ۞ before a forgotten ayah stays plain while the ayah is hidden,
// and takes the rose band with the ayah's first word.
test.describe('a forgotten ayah after ۞ in recite mode', () => {
  test.use({ seed: { 'ayah-forgot': { '2:26': { forgot: 1, at: 1 } }, 'reader-place': { page: 5, position: { start: '2:25', shown: null, words: 0 } } } });
  test('its ۞ takes the rose band only when the ayah\'s first word shows', async ({ page }) => {
    await open(page, '/read');
    const next = page.getByRole('button', { name: 'أظهر الكلمة التالية' });
    await moreRecite(page);
    await expect(next).toBeVisible();
    const roses = [light.bands.forgot, dark.bands.forgot].map(rgb);
    const roseOnSign = () => page.evaluate(rose => {
      const sign = [...document.querySelectorAll('div, span')].find(node => [...node.childNodes].some(child => child.nodeType === Node.TEXT_NODE && child.textContent?.includes('۞')));
      if (!sign) return null;
      const at = sign.getBoundingClientRect();
      return [...document.querySelectorAll('div')].some(node => {
        if (!rose.includes(getComputedStyle(node).backgroundColor)) return false;
        const box = node.getBoundingClientRect();
        return box.left < at.right && box.right > at.left && box.top < at.bottom && box.bottom > at.top;
      });
    }, roses);
    await expect.poll(roseOnSign).toBe(false);
    await page.getByRole('button', { name: 'أظهر الآية التالية' }).click();
    await expect.poll(roseOnSign).toBe(false);
    await next.click();
    await expect.poll(roseOnSign).toBe(true);
  });
});

test.describe('word review', () => {
  test.use({ seed: { 'ayah-forgot': { '1:2:1': { forgot: 1, at: 1 } }, 'reader-place': { page: 1, reviewing: true, position: { start: '1:2', gaps: [1], shown: null, words: 0 } }, 'reader-write': true } });

  // Owner, 2026-11-21: the ayah is hidden; a step shows it up to the forgotten word, which is then the one box.
  test('shows the ayah up to the marked word, tests only that word and removes its mark after a correct answer', async ({ page }) => {
    await open(page, '/read');
    await expect(page.getByRole('button', { name: 'أظهر الآية التالية' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'اكتب هذه الكلمة', exact: true })).toHaveCount(0);
    await page.getByRole('button', { name: 'أظهر الآية التالية' }).click();
    await expect(page.getByRole('button', { name: 'اكتب هذه الكلمة', exact: true })).toHaveCount(1);
    await page.getByLabel('اكتب الكلمة').fill('لله');
    await expect.poll(async () => Object.keys((await stored<object>(page, 'ayah-forgot')) ?? {})).toEqual([]);
  });

  test('a wrong answer resets only the word mark, and shows what was typed over the word', async ({ page }) => {
    await open(page, '/read');
    await page.getByRole('button', { name: 'أظهر الآية التالية' }).click();
    await expect(page.getByRole('button', { name: 'اكتب هذه الكلمة', exact: true })).toHaveCount(1);
    await page.getByLabel('اكتب الكلمة').fill('رب');
    await page.getByLabel('اكتب الكلمة').press('Enter');
    await expect(page.getByLabel('كتبت: رب')).toBeVisible();
    await expect.poll(() => stored(page, 'ayah-forgot')).toEqual({ '1:2:1': { forgot: 2, at: expect.any(Number) } });
  });
});

for (const theme of ['light', 'dark'] as const) {
  test.describe(`forgotten word in ${theme}`, () => {
    test.use({ seed: { theme: JSON.stringify(theme), 'ayah-forgot': { '1:2:1': { forgot: 1, at: 1 } }, 'reader-place': { page: 1 } } });

    test('the reader and home review show the word mark', async ({ page }) => {
      await open(page, '/read');
      await expect(page.getByText(HAMD, { exact: true }).first()).toBeVisible();
      const capture = async (name: string) => {
        if (process.env.WORD_SCREENSHOTS) await page.screenshot({ path: `docs/screenshots/forgotten-word/${theme}-${name}.jpg`, type: 'jpeg', quality: 85 });
      };
      await capture('reader');
      await page.goto('/');
      await page.getByText('هل تذكرها؟', { exact: true }).scrollIntoViewIfNeeded();
      const show = page.getByRole('button', { name: 'أظهر الآية', exact: true }).first();
      await expect(show).toBeVisible();
      await expect(page.getByText(HAMD, { exact: true }).first()).toBeVisible();
      await capture('review');
      // One tap shows the whole ayah (owner, 2027-01-01), then the card asks (owner, 2026-12-04).
      await show.click();
      await expect(page.getByRole('button', { name: 'تذكّرتها', exact: true }).first()).toBeVisible();
    });
  });
}

test.describe('two word reviews in one ayah', () => {
  test.use({ seed: { 'ayah-forgot': { '1:2:0': { forgot: 1, at: 1 }, '1:2:1': { forgot: 1, at: 1 } }, 'reader-place': { page: 1, reviewing: true, position: { start: '1:2', gaps: [0, 1], shown: null, words: 0 } }, 'reader-write': true } });

  // Both words are one stop (owner, 2026-11-21): the answer to the first shows over it, and the second is the next box, empty.
  test('the next word has its own blank while the previous answer stays over its word', async ({ page }) => {
    await open(page, '/read');
    await page.getByLabel('اكتب الكلمة').fill('خطأ');
    await page.getByLabel('اكتب الكلمة').press('Enter');
    await expect(page.getByLabel('كتبت: خطأ')).toBeVisible();
    await expect(page.getByRole('button', { name: 'اكتب هذه الكلمة', exact: true })).toHaveCount(1);
    await expect(page.getByLabel('اكتب الكلمة')).toHaveValue('');
    await expect.poll(async () => (await stored<Record<string, { forgot?: number }>>(page, 'ayah-forgot'))?.['1:2:0']?.forgot).toBe(2);
    await page.getByLabel('اكتب الكلمة').fill('لله');
    await expect.poll(async () => Object.keys((await stored<object>(page, 'ayah-forgot')) ?? {})).toEqual(['1:2:0']);
    // The second answer keeps the first one's feedback over its word.
    await expect(page.getByLabel('كتبت: خطأ')).toBeVisible();
  });
});

test('recite from the top bar starts at the page start', async ({ page }) => {
  const start = async () => (await stored<{ position: { start: string } }>(page, 'reader-recite-last'))?.position.start;
  await open(page, '/read');
  // A tapped ayah is selected, but the top bar still recites from the page's first ayah (owner, 2026-11-17).
  await page.getByText(IHDINA, { exact: true }).first().click();
  await reciteFrom(page);
  await expect.poll(start).toBe('1:1');
  await reciteBarsHidden(page);
});

test('the recite bar opens with its way out, and every button behind «المزيد» fits inside it on a 360-point phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await open(page, '/read');
  await page.getByText(IHDINA, { exact: true }).first().click();
  await reciteFrom(page);
  const bar = page.getByRole('toolbar', { name: 'أدوات التسميع' });
  await expect(bar.getByRole('button', { name: 'إنهاء التسميع' })).toBeVisible();
  await moreRecite(page);
  await expect(bar).toBeInViewport({ ratio: 1 });
  const edge = (await bar.boundingBox())!;
  expect(edge.x).toBeGreaterThanOrEqual(0);
  expect(edge.x + edge.width).toBeLessThanOrEqual(360);
  for (const button of await bar.getByRole('button').all()) {
    const box = (await button.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(edge.x);
    expect(box.x + box.width).toBeLessThanOrEqual(edge.x + edge.width);
    expect(box.y + box.height).toBeLessThanOrEqual(edge.y + edge.height);
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  }
});

test('reciting by touching the page folds the bar, and the circle leads back to ending it', async ({ page }) => {
  await open(page, '/read');
  await page.getByText(IHDINA, { exact: true }).first().click();
  await reciteFrom(page);
  const bar = page.getByRole('toolbar', { name: 'أدوات التسميع' });
  await expect(bar).toBeVisible();
  await page.mouse.click(220, 400);
  await expect(bar).toHaveCount(0);
  const circle = page.getByRole('button', { name: 'افتح أدوات التسميع' });
  const box = (await circle.boundingBox())!;
  const screen = page.viewportSize()!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(screen.width);
  expect(box.y + box.height).toBeLessThanOrEqual(screen.height);
  await circle.click();
  await bar.getByRole('button', { name: 'إنهاء التسميع' }).click();
  await expect.poll(async () => (await stored<{ position: unknown }>(page, 'reader-place'))?.position).toBeNull();
  await expect(circle).toHaveCount(0);
});

test('the recite sheet offers the page and the selected ayah, and nothing to continue or review on a first visit', async ({ page }) => {
  const start = async () => (await stored<{ position: { start: string } }>(page, 'reader-recite-last'))?.position.start;
  await open(page, '/read');
  await page.getByText(IHDINA, { exact: true }).first().click();
  await page.getByRole('button', { name: 'تسميع: أخفِ الآيات وأظهرها واحدة واحدة' }).click();
  await page.getByRole('button', { name: 'المزيد من طرق التسميع' }).click();
  await expect(page.getByRole('radio')).toHaveCount(2);
  await page.getByRole('radio', { name: /^من الآية المختارة/ }).click();
  await page.getByRole('button', { name: 'ابدأ التسميع' }).click();
  await expect.poll(start).toBe('1:6');
});

test.describe('the eye with a recitation to continue and a forgotten ayah', () => {
  test.use({ seed: { 'ayah-forgot': { '2:5': { forgot: 1, at: 1 } }, 'reader-recite-last': { page: 3, position: { start: '2:17', shown: null, words: 0 } } } });
  test('continues where the recitation stopped', async ({ page }) => {
    await open(page, '/read');
    await page.getByText(HAMD, { exact: true }).first().click();
    await reciteFrom(page, /^تابع من حيث توقفت/);
    await expect.poll(() => readerPage(page)).toBe(3);
    await expect(page.getByRole('button', { name: 'أظهر الآية التالية' })).toBeVisible();
  });
  test('reviews what was forgotten', async ({ page }) => {
    await open(page, '/read');
    await page.getByText(HAMD, { exact: true }).first().click();
    await reciteFrom(page, /^ما نسيت/, 'راجع آية واحدة');
    await expect.poll(() => readerPage(page)).toBe(2);
    await expect(page.getByText(/مراجعة/)).toBeVisible();
  });
});

test.describe('reviewing only some of what was forgotten', () => {
  test.use({ seed: { 'ayah-forgot': { '2:5': { forgot: 1, at: 1 }, '2:255:3': { forgot: 1, at: 2 }, '3:7': { forgot: 1, at: 3 }, '3:8': { forgot: 1, at: 4 }, '36:1': { forgot: 1, at: 5 } } } });
  // Owner, 2026-12-20: the forgotten review starts only after a setup step that picks which forgotten ayat to recite.
  test('reviews only the surahs picked, from the first of them', async ({ page }) => {
    await open(page, '/read');
    await page.getByText(HAMD, { exact: true }).first().click();
    await page.getByRole('button', { name: 'تسميع: أخفِ الآيات وأظهرها واحدة واحدة' }).click();
    await page.getByRole('button', { name: 'المزيد من طرق التسميع' }).click();
    await page.getByRole('radio', { name: /^ما نسيت/ }).click();
    await expect(page.getByRole('button', { name: 'راجع ٥ آيات' })).toBeVisible();
    await page.getByRole('radio', { name: 'سور أختارها' }).click();
    await expect(page.getByRole('button', { name: /^راجع / })).toBeDisabled();
    await page.getByRole('checkbox', { name: new RegExp(`^${S(3)}`) }).click();
    await page.getByRole('button', { name: 'راجع آيتين' }).click();
    await expect.poll(() => readerPage(page)).toBe(50);
    await expect(page.getByLabel('مراجعة ١ من ٢')).toBeVisible();
  });
});

// Owner, 2026-12-20: the long-press menu sits above or below the held line, never over it.
for (const word of [HAMD, IHDINA]) {
  test(`the long-press menu leaves the held line of «${word}» in sight`, async ({ page }) => {
    await open(page, '/read');
    await pressWord(page, word);
    const held = (await page.getByText(word, { exact: true }).first().boundingBox())!;
    const menu = (await page.getByRole('toolbar').first().boundingBox())!;
    expect(menu.y + menu.height <= held.y || menu.y >= held.y + held.height, `menu ${JSON.stringify(menu)} over the word ${JSON.stringify(held)}`).toBe(true);
  });
}

// Owner, 2026-12-29: the menu is a sheet, and the page moves up so the ayah stays above it. Owner, 2026-12-30: it opens
// small, and a section picked or a pull up raises it.
test.describe('an ayah low on the page', () => {
  test.use({ seed: { 'reader-place': { page: 42 } } });
  test('moves up whole above the menu, and back down when the menu closes', async ({ page }) => {
    await open(page, '/read');
    const last = page.getByText('سَمِيعٌ', { exact: true }).first();
    // The page draws itself again once after it measures its lines, so its first box can be gone.
    await expect.poll(() => last.boundingBox()).not.toBeNull();
    const before = (await last.boundingBox())!;
    // The bars show, and hide while the page is up, so the tab bar never covers the ayah.
    await last.click();
    await expect(tab(page, 'القرآن')).toBeInViewport();
    await pressWord(page, 'بِٱلطَّٰغُوتِ');
    const sheet = page.getByRole('button', { name: 'كبّر الورقة' });
    await expect.poll(async () => (await sheet.boundingBox())!.y - (await last.boundingBox())!.y).toBeGreaterThan(before.height);
    await expect.poll(async () => (await tab(page, 'القرآن').boundingBox())!.y - (await sheet.boundingBox())!.y).toBeGreaterThan(0);
    const top = async () => (await page.getByRole('button', { name: /الورقة$/ }).boundingBox())!.y;
    const small = await top();
    expect(small).toBeGreaterThan(page.viewportSize()!.height / 2);
    await menuTab(page, 'التفسير').click();
    await expect.poll(top).toBeLessThan(page.viewportSize()!.height / 2);
    await expect.poll(async () => (await top()) - (await last.boundingBox())!.y).toBeGreaterThan(before.height);
    // The last height fills the screen (owner, 2026-12-30), so nothing of the mushaf is left to press beside it.
    await sheet.click();
    await expect.poll(top).toBeLessThan(before.height);
    await page.getByRole('button', { name: 'إغلاق' }).last().click();
    await expect.poll(async () => Math.round((await last.boundingBox())!.y)).toBe(Math.round(before.y));
  });
});

const LONG_REVIEWS = [
  { surahs: [2], shown: 'مراجعة ١ من ٢٨٦' },
  { surahs: [2, 3, 4, 5, 6, 7], shown: 'مراجعة ١ من ١١٥٣' },
];
for (const { surahs, shown } of LONG_REVIEWS) {
  test.describe(`a review of ${surahs.length} surahs`, () => {
    const sizes: Record<number, number> = { 2: 286, 3: 200, 4: 176, 5: 120, 6: 165, 7: 206 };
    const forgot = Object.fromEntries(surahs.flatMap(surah => Array.from({ length: sizes[surah] }, (_, at) => [`${surah}:${at + 1}`, { forgot: 1, at: 1 }])));
    test.use({ seed: { 'ayah-forgot': forgot } });
    test('its count fits in the recite bar beside every button on a 360-point phone', async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 800 });
      await open(page, '/read');
      await page.getByText(HAMD, { exact: true }).first().click();
      await reciteFrom(page, /^ما نسيت/, /^راجع /);
      const bar = page.getByRole('toolbar', { name: 'أدوات التسميع' });
      const edge = (await bar.boundingBox())!;
      const inside = (box: { x: number; y: number; width: number; height: number }) => {
        expect(box.x).toBeGreaterThanOrEqual(edge.x);
        expect(box.x + box.width).toBeLessThanOrEqual(edge.x + edge.width);
        expect(box.y + box.height).toBeLessThanOrEqual(edge.y + edge.height);
      };
      inside((await bar.getByLabel(shown).boundingBox())!);
      for (const button of await bar.getByRole('button').all()) {
        const box = (await button.boundingBox())!;
        inside(box);
        expect(box.width).toBeGreaterThanOrEqual(44);
      }
    });
  });
}

test('recite from an ayah\'s long-press menu starts at that ayah', async ({ page }) => {
  const start = async () => (await stored<{ position: { start: string } }>(page, 'reader-recite-last'))?.position.start;
  await open(page, '/read');
  await pressWord(page, IHDINA);
  await page.getByRole('button', { name: 'سمّع من هذه الآية' }).click();
  await expect(page.getByRole('button', { name: 'أظهر الآية التالية' })).toBeVisible();
  await expect.poll(start).toBe('1:6');
  await reciteBarsHidden(page);
  // The bar's reset hides the whole page again and recites it from its first ayah (owner, 2026-11-20).
  const shown = async () => (await stored<{ position: { start: string; shown: string | null } }>(page, 'reader-recite-last'))?.position;
  await page.getByRole('button', { name: 'أظهر الآية التالية' }).click();
  await expect.poll(async () => (await shown())?.shown).toBe('1:6');
  await moreRecite(page);
  await page.getByRole('button', { name: 'أخفِ الصفحة وسمّع من أولها' }).click();
  await expect.poll(shown).toEqual({ start: '1:1', shown: null, words: 0 });
  await expect(page.getByRole('button', { name: 'ارجع خطوة' })).toBeDisabled();
});

test('the recite bar floats over a full-size page, goes wherever it is dragged, stays there, and folds into a circle', async ({ page }) => {
  await open(page, '/read');
  // The page measures its lines and draws once more, so its place is read once it holds still.
  const pageTop = async () => (await page.getByText(HAMD, { exact: true }).first().boundingBox())?.y ?? -1;
  await expect.poll(pageTop).toBeGreaterThan(0);
  await page.waitForTimeout(300);
  const before = await pageTop();
  await page.getByText(HAMD, { exact: true }).first().click();
  await reciteFrom(page);
  const bar = page.getByRole('toolbar', { name: 'أدوات التسميع' });
  const box = async () => (await bar.boundingBox())!;
  expect((await box()).y).toBeGreaterThan(600);
  // The page keeps its place and size: the bar takes no room from it (owner, 2026-11-19). Within half a point, as a
  // wider screen lays the lines out at fractions of a point.
  await expect.poll(pageTop).toBeCloseTo(before, 0);
  // Every bar button is a full 44-point box (ui/tapSize.ts).
  const button = (await page.getByRole('button', { name: 'أظهر الآية التالية' }).boundingBox())!;
  expect(Math.min(button.width, button.height)).toBeGreaterThanOrEqual(44);
  // Dragged up and to the side, by a spot that is not a button, it stays where it is let go.
  const from = await box();
  const grab = { x: from.x + 3, y: from.y + from.height / 2 };
  await page.mouse.move(grab.x, grab.y);
  await page.mouse.down();
  for (let step = 1; step <= 10; step++) { await page.mouse.move(grab.x - step * 3, grab.y - step * 35); await page.waitForTimeout(16); }
  // It is under the finger while the finger is still down, not only once it lifts (owner, 2026-11-20).
  await expect.poll(async () => (await box()).y).toBeLessThan(from.y - 300);
  await page.mouse.up();
  const dropped = await box();
  // Its place is kept where it shows, for next time.
  const screen = page.viewportSize()!.height;
  await expect.poll(() => stored<{ recite: { y: number } }>(page, 'floating-bars').then(places => Math.round((places?.recite.y ?? 1) * screen)))
    .toBeCloseTo(dropped.y + dropped.height / 2, -1);
  // Folded, it is a circle where it was; a tap on the circle opens it again.
  await moreRecite(page);
  await page.getByRole('button', { name: 'اطوِ الشريط في دائرة' }).click();
  const circle = page.getByRole('button', { name: 'افتح أدوات التسميع' });
  await expect(circle).toBeVisible();
  expect(Math.abs((await circle.boundingBox())!.y - dropped.y)).toBeLessThan(40);
  await expect.poll(() => stored<{ recite: { folded: boolean } }>(page, 'floating-bars').then(places => places?.recite.folded)).toBe(true);
  await circle.click();
  await expect(page.getByRole('button', { name: 'أظهر الآية التالية' })).toBeVisible();
});

test.describe('zoom', () => {
  test.use({ seed: { 'reader-zoom': 1.6, 'reader-place': { page: 3 } } });

  test('pinching a zoomed page back out sets the printed page again, all on the screen', async ({ page }) => {
    await open(page, '/read');
    // A word on page 3's last line: below the screen while zoomed, on it at the printed size.
    const last = page.getByText('رَبِحَت', { exact: true });
    const bottom = async () => { const box = await last.boundingBox(); return box ? box.y + box.height : Infinity; };
    const screen = page.viewportSize()!.height;
    await expect.poll(bottom).toBeGreaterThan(screen);
    const cdp = await page.context().newCDPSession(page);
    const fingers = (gap: number) => [{ x: 195 - gap / 2, y: 400, id: 1 }, { x: 195 + gap / 2, y: 400, id: 2 }];
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: fingers(240) });
    for (let gap = 220; gap >= 80; gap -= 20) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: fingers(gap) });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect.poll(() => stored<number>(page, 'reader-zoom')).toBe(1);
    await expect.poll(bottom).toBeLessThan(screen);
  });
});

test.describe('moving the فاصلة', () => {
  test.use({ seed: { 'reading-fasila': { quran: { key: '2:1', page: 2 } } } });
  const fasilaPage = (page: import('@playwright/test').Page) => stored<{ quran?: { page: number } }>(page, 'reading-fasila').then(marks => marks?.quran?.page);

  test('moving the فاصلة offers to put it back where it was', async ({ page }) => {
    await open(page, '/read');
    await page.getByText(HAMD, { exact: true }).first().click();
    await page.getByRole('button', { name: 'ضع الفاصلة في هذه الصفحة: هنا توقفت' }).click();
    await expect.poll(() => fasilaPage(page)).toBe(1);
    await page.getByRole('button', { name: new RegExp(`^أعد الفاصلة إلى ${S(2)}`) }).click();
    await expect.poll(() => fasilaPage(page)).toBe(2);
    await expect(page.getByRole('button', { name: /^أعد الفاصلة/ })).toHaveCount(0);
  });

  // Owner, 2026-12-02: a one-finger swipe up with nothing selected moves the فاصلة to the page shown.
  // Owner, 2026-12-17: with a word, some words or an ayah selected, it applies the mark the double tap does not.
  const forgot = (page: Page) => stored<Record<string, unknown>>(page, 'ayah-forgot').then(due => Object.keys(due ?? {}));
  const saved = (page: Page) => stored<{ id: string }[]>(page, 'bookmarks').then(list => (list ?? []).map(item => item.id));

  test('a swipe up with nothing selected moves the فاصلة', async ({ page }) => {
    await open(page, '/read');
    await expect(page.getByText(HAMD, { exact: true }).first()).toBeVisible();
    await swipeUp(page);
    await expect.poll(() => fasilaPage(page)).toBe(1);
    expect(await forgot(page)).toEqual([]);
  });

  // Owner, 2026-12-31: the double tap marks an ayah forgotten, since the swipe already saves it.
  test('a double tap marks the ayah forgotten and a second one takes the mark off', async ({ page }) => {
    await open(page, '/read');
    const word = page.getByText(HAMD, { exact: true }).first();
    await word.dblclick();
    await expect.poll(() => forgot(page)).toEqual(['1:2']);
    expect(await saved(page)).toEqual([]);
    await word.dblclick();
    await expect.poll(() => forgot(page)).toEqual([]);
  });

  test('a swipe up on a tapped ayah saves the ayah', async ({ page }) => {
    await open(page, '/read');
    await page.getByText(HAMD, { exact: true }).first().click();
    await swipeUp(page);
    await expect.poll(() => saved(page)).toEqual([expect.stringContaining('1:2')]);
    expect(await forgot(page)).toEqual([]);
    expect(await fasilaPage(page)).toBe(2);
  });

  test.describe('when the double tap saves', () => {
    test.use({ seed: { 'reading-fasila': { quran: { key: '2:1', page: 2 } }, 'reader-gestures': { read: { double: 'save' } } } });

    test('a swipe up on a pressed word marks that word forgotten', async ({ page }) => {
      await open(page, '/read');
      await pressWord(page, HAMD);
      // The page above the menu's sheet.
      await swipeUp(page, 0.38);
      await expect.poll(() => forgot(page)).toEqual(['1:2:0']);
      await expect(page.getByRole('toolbar')).toHaveCount(0);
      expect(await fasilaPage(page)).toBe(2);
    });
  });
});

test('a downloaded recitation is deleted only after a question, and the reciters lead back to the listening', async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem('listen-packs')) localStorage.setItem('listen-packs', JSON.stringify([{ reciter: 7, kind: 'surah:1', label: 'سورة الفاتحة', keys: ['1:1', '1:2'] }]));
  });
  await open(page, '/read');
  await pressWord(page, HAMD);
  await page.getByRole('button', { name: 'استمع من هذه الآية' }).click();
  await page.getByRole('toolbar', { name: 'الاستماع' }).getByRole('button', { name: 'التكرار والقارئ' }).click();
  await page.getByRole('button', { name: 'القارئ والتنزيل' }).click();
  if (process.env.E2E_SHOTS) { await page.emulateMedia({ colorScheme: 'dark' }); await page.waitForTimeout(500); await page.screenshot({ path: `${process.env.E2E_SHOTS}/reciters.png` }); }
  const pack = page.getByRole('button', { name: /على الهاتف، احذفه$/ });
  await pack.click();
  const asked = page.getByRole('heading', { name: 'أتحذف التنزيل؟' });
  await expect(asked).toBeVisible();
  if (process.env.E2E_SHOTS) { await page.waitForTimeout(300); await page.screenshot({ path: `${process.env.E2E_SHOTS}/delete.png` }); }
  await page.getByRole('button', { name: 'أبقها', exact: true }).last().click();
  await expect(asked).toBeHidden();
  await expect(pack).toBeVisible();
  await pack.click();
  await page.getByRole('button', { name: 'احذف', exact: true }).click();
  await expect(pack).toHaveCount(0);
  await expect.poll(() => stored(page, 'listen-packs')).toEqual([]);
  await page.getByRole('button', { name: 'عد إلى الاستماع' }).click();
  await expect(page.getByText('كرّر كل آية')).toBeVisible();
});

test('only the page in view is read out: the pages either side are hidden from a screen reader', async ({ page }) => {
  await open(page, '/mushaf?page=3');
  await expect(page.getByRole('button', { name: 'فهرس السور والبحث' })).toBeVisible();
  const read = () => page.evaluate(() => [...document.querySelectorAll('span, div')].filter(element => {
    const box = element.getBoundingClientRect();
    return !element.children.length && /[\u0621-\u064A]/.test(element.textContent ?? '') && box.width > 0 && (box.right <= 0 || box.left >= innerWidth) && !element.closest('[aria-hidden="true"]');
  }).length);
  await expect.poll(read).toBe(0);
});

// Owner, 2026-12-26: on its side the page was drawn whole, small in the middle, with empty space on both sides.
test.describe('one page on a screen lying down', () => {
  const linesWidth = (page: Page) => page.evaluate(font => {
    const boxes = [...document.querySelectorAll('div')]
      .filter(box => !box.childElementCount && box.textContent && getComputedStyle(box).fontFamily.includes(font))
      .map(box => box.getBoundingClientRect()).filter(box => box.width && box.left >= 0 && box.right <= innerWidth);
    return (Math.max(...boxes.map(box => box.right)) - Math.min(...boxes.map(box => box.left))) / innerWidth;
  }, QURAN_FONT);

  test('on a phone the lines fill the width, the opened ayah shows, and the page scrolls to its foot', async ({ page }) => {
    await page.setViewportSize({ width: 956, height: 440 });
    await open(page, '/mushaf?at=65:4');
    await expect(page.getByText('يَئِسۡنَ', { exact: true })).toBeInViewport({ ratio: 0.99 });
    expect(await linesWidth(page)).toBeGreaterThan(0.85);
    await expect(async () => {
      await swipeUp(page);
      await expect(page.getByText(num(558), { exact: true })).toBeInViewport({ timeout: 500 });
    }).toPass();
  });

  test('on an iPad set to one page the lines fill the width too', async ({ page }) => {
    await page.setViewportSize({ width: 1180, height: 820 });
    await page.addInitScript(() => localStorage.setItem('mushaf-spread', 'false'));
    await open(page, '/mushaf?at=65:4');
    await expect(page.getByText('يَئِسۡنَ', { exact: true })).toBeInViewport({ ratio: 0.99 });
    expect(await linesWidth(page)).toBeGreaterThan(0.85);
  });
});
