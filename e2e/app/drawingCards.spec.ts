import { closeSource, expect, open, openSource, test, type Seed, loose, named } from './fixtures';
import { SURAH_NAMES } from '../../shared/quran/surahNames';
import { cardBookmarkId } from '../../shared/bookmarkKind';

// Owner, 2026-11-20 (sketch layout-cleanup panel 6): home draws the drawings built for their pages, each card the page's own
// component, its open button opening that page at the item. Each card is saved, so the library draws it whatever the day.
const saved = (kind: string, item: string): Seed => ({ bookmarks: [{ id: cardBookmarkId(kind, item), text: '', href: '', savedAt: Date.now() }] });

test.describe('«صلاته»', () => {
  test.use({ seed: saved('ties', 'az-zubayr-ibn-al-awwam') });
  test('draws the ties ring, a person on it opens his page, and the card opens the ties page', async ({ page }) => {
    await open(page, '/library');
    await page.getByRole('link', { name: /^أمه: / }).click();
    await expect(page).toHaveURL(/\/person\?slug=/);
    await page.goBack();
    await page.getByRole('button', { name: named('افتح صلاته: الزبير بن العوام') }).click();
    await expect(page).toHaveURL(/\/ties\?slug=az-zubayr-ibn-al-awwam/);
  });
});

test.describe('a battle', () => {
  test.use({ seed: saved('battle', 'uhud') });
  test('draws its map and the two sides\' numbers, and opens its page', async ({ page }) => {
    await open(page, '/library');
    await expect(page.getByLabel('خريطة: أحد').filter({ visible: true })).toBeVisible();
    await expect(page.getByLabel(/^في الميدان: المسلمون ٧٠٠، ٣٠٠٠/).filter({ visible: true })).toBeAttached();
    await page.getByRole('button', { name: 'افتح غزوة أحد' }).filter({ visible: true }).click();
    await expect(page).toHaveURL(/\/battle\?slug=uhud/);
  });
});

test.describe('a hadith\'s scene', () => {
  test.use({ seed: saved('hadith-scene', 'muslim-jibril-2') });
  test('draws the whole report as a chat and opens the hadith', async ({ page }) => {
    await open(page, '/library');
    await expect(page.getByText('رَجُلٌ', { exact: true }).first()).toBeVisible();
    await page.getByRole('button', { name: 'افتح الحديث في صحيح مسلم' }).click();
    await expect(page).toHaveURL(/\/hadith-unit\?unit=muslim-jibril/);
  });
});

test.describe('«فواتح السور»', () => {
  test.use({ seed: saved('opening', 'hamd') });
  test('draws the card of openings, a surah opens the mushaf, and the card opens the openings page at it', async ({ page }) => {
    await open(page, '/library');
    await expect(page.getByRole('link', { name: `افتح ${SURAH_NAMES[18]} في المصحف` })).toBeVisible();
    await page.getByRole('button', { name: 'افتح «الحمد لله» في فواتح السور' }).click();
    await expect(page).toHaveURL(/\/opening-kind\?at=hamd/);
    await expect(page.getByRole('link', { name: `افتح ${SURAH_NAMES[34]} في المصحف` })).toBeInViewport();
  });
});

test.describe('«القَسَم في القرآن»', () => {
  test.use({ seed: saved('oath', '51:1') });
  test('draws the oath and opens the oaths page at it', async ({ page }) => {
    await open(page, '/library');
    const place = `${SURAH_NAMES[51]} ١–٤`;
    await expect(page.getByRole('heading', { name: 'من القَسَم في القرآن' })).toBeVisible();
    // One way in under a card: «افتح». The band over the ayat opens the mushaf (owner, 2026-12-23).
    await expect(page.getByRole('button', { name: `افتح ${place} في المصحف` })).toHaveCount(0);
    await expect(page.getByRole('button', { name: `اقرأ ${place} في المصحف` })).toBeVisible();
    await page.getByRole('button', { name: `افتح ${place} في صفحة القَسَم` }).click();
    await expect(page).toHaveURL(/\/oath-part\?at=51(%3A|:)1/);
    await expect(page.getByRole('heading', { name: place, exact: true })).toBeInViewport();
  });
});

// Owner, 2026-11-21 (sketch feed-visuals panels 1-3, 7-9): the people drawings.
test.describe('the Prophet\'s ﷺ children as a ring', () => {
  test.use({ seed: saved('ring', 'kin:prophet-muhammad:child') });
  // Owner, 2026-11-22: al-Tayyib and al-Tahir are off the drawing, and Ibn al-Qayyim's words on them are in the references,
  // so the card keeps the home layout.
  test('keeps al-Tayyib and al-Tahir off the card with Ibn al-Qayyim\'s words in its references, a daughter opens her page, and the card opens his ties', async ({ page }) => {
    await open(page, '/library');
    await expect(page.getByRole('button', { name: /على خلاف/ })).toHaveCount(0);
    await openSource(page);
    await expect(page.getByText(/الطيب والطاهر/)).toBeVisible();
    await closeSource(page);
    // Round her father she is «فاطمة»: his name is in the middle of the same drawing (owner, 2026-11-23).
    await page.getByRole('link', { name: named('فاطمة') }).click();
    await expect(page).toHaveURL(/\/person\?slug=fatimah-bint-muhammad/);
    await page.goBack();
    await page.getByRole('button', { name: /^افتح صلات رسول الله ﷺ/ }).click();
    await expect(page).toHaveURL(/\/ties\?slug=prophet-muhammad/);
  });
});

test.describe('«أصهاره»', () => {
  test.use({ seed: saved('group', 'inlaws:prophet-muhammad') });
  test('draws his wives and their fathers, says it in words, and opens «بينه وبين…» with them', async ({ page }) => {
    await open(page, '/library');
    // The drawing and the words swap from the row under the card (owner, 2026-11-22: no switch inside a card).
    await page.getByRole('button', { name: 'النص', exact: true }).click();
    await expect(page.getByText(loose(/حفصة/)).first()).toBeVisible();
    await page.getByRole('button', { name: 'ارسم الصلة بينهم' }).click();
    await expect(page).toHaveURL(/\/between\?slugs=prophet-muhammad(,|%2C)/);
  });
});

test.describe('«ملتقى نسبه ﷺ بأنساب الخلفاء الأربعة»', () => {
  test.use({ seed: saved('meet', 'prophet-muhammad,abu-bakr-as-siddiq,umar-ibn-al-khattab,uthman-ibn-affan,ali-ibn-abi-talib') });
  test('draws the five lines and opens the nasab page with all five', async ({ page }) => {
    await open(page, '/library');
    await expect(page.getByText(/^ملتقى نسبه ﷺ/)).toBeVisible();
    // The fathers they share above the meeting open from one button, which also hides them again (owner, 2026-12-26).
    await expect(page.getByText('لؤي', { exact: true })).toHaveCount(0);
    await page.getByRole('button', { name: 'أظهر بقية النسب' }).click();
    await expect(page.getByText('لؤي', { exact: true })).toBeVisible();
    await expect(page.getByText('عدنان', { exact: true })).toBeAttached();
    await page.getByRole('button', { name: 'افتح النسب' }).click();
    await expect(page).toHaveURL(/\/nasab\?slug=prophet-muhammad(,|%2C)abu-bakr-as-siddiq/);
  });
});

// Owner, 2026-12-06: the kunya card is the laqab card's look (option ج): the person's names, the kunya as a chip, al-Dhahabi's
// sentence that gives it; the card's head names the kunya, not the person a second time.
test.describe('«كنية وصاحبها»', () => {
  test.use({ seed: saved('kunya', 'suhail-ibn-amr|أبو يزيد') });
  test('gives his names, the kunya as a chip and al-Dhahabi\'s sentence with it', async ({ page }) => {
    await open(page, '/library');
    const head = page.getByRole('heading', { name: 'كنية وصاحبها', exact: true });
    const card = head.locator('xpath=ancestor::div[.//*[@data-testid="feed-card"]][1]').getByTestId('feed-card');
    await expect(card.getByText(named('أبو يزيد')).first()).toBeVisible();
    await expect(card).toContainText('يُكْنَى');
    // His entry names him «سُهَيْلُ بنُ عَمْرٍو» only; al-Dhahabi gave the family's nasab once, in his son Abu Jandal's entry
    // (owner, 2026-12-06), so the full-name line is read from there, and the bare name is not drawn twice.
    const bare = (text: string) => text.replace(/[\u064B-\u0652\u0670]/gu, '');
    const text = bare((await card.textContent())!);
    expect(text).toContain('سهيل بن عمرو بن عبد شمس بن عبد ود بن نصر بن حسل بن عامر بن لؤي بن غالب بن فهر');
    expect(text.split('سهيل بن عمرو').length - 1).toBe(2);
  });
});

// «من التراجم» (owner, 2026-11-23, sketch tarajim-feed-card design أ): the person in brief. Who gives each reading and saying
// is in the sources sheet, not over the book's words (owner, 2026-12-03/05/06).
test.describe('«من التراجم»', () => {
  test.use({ seed: saved('tarajim', 'abu-bakrah-al-thaqafi-0') });
  test('gives his name, his death and his virtue with no «عند فلان» or «قال فلان:» over them (owner, 2026-12-06: who said it is in the sources)', async ({ page }) => {
    await open(page, '/library');
    await expect(page.getByRole('heading', { name: 'من التراجم', exact: true })).toBeVisible();
    await expect(page.getByText(/^عند /)).toHaveCount(0);
    await expect(page.getByText(/^قال [^:]+:$/)).toHaveCount(0);
    await page.getByRole('button', { name: 'افتح ترجمة أبي بكرة الثقفي' }).click();
    await expect(page).toHaveURL(/\/person\?slug=abu-bakrah-al-thaqafi/);
  });
});

// Owner, 2027-01-01: «حياتهما معًا» on Home follows its page: the two seals, then what they shared as cards with pictures.
test.describe('«حياتهما معًا»', () => {
  test.use({ seed: saved('lives', 'iyas-ibn-al-bukayr,khubayb-ibn-yasaf') });
  test('shows both people and what they shared, each opening its own page', async ({ page }) => {
    await open(page, '/library');
    await page.getByRole('link', { name: named('غزوة بدر') }).filter({ visible: true }).click();
    await expect(page).toHaveURL(/\/battle\?slug=badr/);
    await page.goBack();
    await page.getByRole('link', { name: named('افتح ترجمة إياس بن أبي البكير') }).filter({ visible: true }).click();
    await expect(page).toHaveURL(/\/person\?slug=iyas-ibn-al-bukayr/);
  });
});

test.describe('a saved timeline pair after a role correction', () => {
  const pair = 'jabir-ibn-abdullah,anas-ibn-malik';
  test.use({ seed: saved('lives', pair) });

  test('opens both people even when the feed no longer suggests the pair', async ({ page }) => {
    await open(page, '/library');
    await page.getByRole('button', { name: /^قارن حياة/ }).click();
    await expect(page).toHaveURL(/\/life\?/);
    expect(new URL(page.url()).searchParams.get('slugs')).toBe(pair);
    await expect(page.getByRole('link', { name: named('افتح ترجمة جابر بن عبد الله') })).toBeVisible();
    await expect(page.getByRole('link', { name: named('افتح ترجمة أنس بن مالك') })).toBeVisible();
  });
});

// Owner, 2026-12-30: a title that names the thing on the card opens that thing; one that starts with «من» opens its section.
test.describe('a card\'s title', () => {
  const saved = (id: string) => ({ bookmarks: [{ id, text: '', href: '', savedAt: Date.now() }] });
  for (const [id, title, address] of [
    ['event:badr', /^غزوة بدر/, /\/battle\?slug=badr/],
    ['view:lives:abu-bakr-as-siddiq,umar-ibn-al-khattab', /^حياتهما معًا، /, /\/life\?slugs=abu-bakr/],
    ['surah:18#aim', /^مقصود سورة /, /\/order\?surah=18/],
    ['hadith:nawawi:15#recorded', /^تخريج الحديث، /, /\/hadith-forty\?n=15/],
  ] as const) test.describe(id, () => {
    test.use({ seed: saved(id) });
    test('opens what it names', async ({ page }) => {
      await open(page, '/library');
      await page.getByRole('button', { name: title }).first().click();
      await expect(page).toHaveURL(address);
    });
  });
});

test.describe("the name under a card's title", () => {
  for (const [kind, item, title, name, address] of [
    ['group', 'story:those-who-answered-after-uhud', 'صلة بينهم', /استجابوا/, /\/story\?slug=those-who-answered-after-uhud/],
    ['ties', 'umar-ibn-al-khattab', 'صلاته', loose(/^عمر/), /\/person\?slug=umar-ibn-al-khattab/],
  ] as const) test.describe(kind, () => {
    test.use({ seed: saved(kind, item) });
    test('opens its own page, and the title opens the drawing', async ({ page }) => {
      await open(page, '/library');
      await page.getByRole('button', { name }).first().click();
      await expect(page).toHaveURL(address);
      await page.goBack();
      await page.getByRole('button', { name: title, exact: true }).click();
      await expect(page).toHaveURL(/\/(between|ties)\?/);
    });
  });
});
