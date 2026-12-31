import { expect, innerHeight, onScreen, open, scrollersIn, shown, swipePager, test } from './fixtures';
import { dark, light } from '../../mobile/src/lib/palette';
import { CARD_CAP_SHARE } from '../../shared/homeFeed';
import { tallCards } from '../longCards.mjs';
import { num } from '../../shared/quran/arabicNumber';
import { bookUrl } from '../../shared/books';
import { surahName as S } from '../../shared/quran/surahNames';
import { mushafMarkOrder as drawn } from '../../shared/quran/quranText/markOrder';
import ukbari from '../../shared/data/quran/irabUkbari';
import { ukbariAt, ukbariCredit } from '../../shared/quran/irab';

// The ayah page's «كلماتها» (owner, 2026-11-30; chips 2026-12-04, as in the i'rab): the ayah's words are chips, and picking
// one shows what both books say on it, his name first; the sheet draws the same.
test('picking a word of the ayah in «كلماتها» shows what each book says on that word', async ({ page }) => {
  await open(page, '/ayah?key=43:79');
  const words = page.getByRole('tab', { name: 'أَبۡرَمُوٓاْ', exact: true }).first();
  await words.scrollIntoViewIfNeeded();
  await words.click();
  await expect(words).toHaveAttribute('aria-selected', 'true');
  // The chosen word sits on the yellow band of a held word in the mushaf (owner, 2026-12-04).
  const hex = (rgb: string) => `#${(rgb.match(/\d+/g) ?? []).slice(0, 3).map(n => Number(n).toString(16).padStart(2, '0')).join('')}`;
  await expect.poll(async () => [dark.bands.word, light.bands.word].includes(hex(await words.evaluate(node => getComputedStyle(node.firstElementChild!).backgroundColor)))).toBe(true);
  await expect(page.getByText('غريب القرآن لابن قتيبة', { exact: true })).toBeVisible();
  await expect(page.getByText(/^المفردات للراغب، \[برم\]$/)).toBeVisible();
  await expect(page.getByText(/أَبۡرَمُوٓاْ\s*:/)).toHaveCount(0);
  // Only the words a book explains can be picked; the others stay muted, so the reader sees where the books speak.
  await expect(page.getByRole('tablist', { name: 'كلمات الآية' }).first().getByRole('tab', { disabled: true }).first()).toBeVisible();
  await page.getByRole('tab', { name: 'مُبۡرِمُونَ', exact: true }).first().click();
  await expect(page.getByText('غريب القرآن لابن قتيبة', { exact: true })).toHaveCount(0);
  await expect(page.getByText(/^المفردات للراغب، \[برم\]$/)).toBeVisible();
  await page.getByRole('button', { name: 'الكلمة في القرآن' }).click();
  await expect(page).toHaveURL(/\/word\?ids=/);
});

// No words of ours over a book's (owner, 2026-12-04): when Ibn Qutaybah explains a phrase, its words light up as chips; no
// heading of the phrase with a colon is written above his words.
test('a phrase a book explains lights its words, with no heading of ours above the book', async ({ page }) => {
  await open(page, '/ayah?key=2:2');
  const words = page.getByRole('tablist', { name: 'كلمات الآية' }).first().getByRole('tab');
  await words.nth(3).scrollIntoViewIfNeeded();
  await words.nth(3).click();
  await expect(shown(page.getByText('غريب القرآن لابن قتيبة', { exact: true }))).toBeVisible();
  for (const at of [2, 3, 4]) await expect(words.nth(at)).toHaveAttribute('aria-selected', 'true');
  await expect(words.nth(1)).toHaveAttribute('aria-selected', 'false');
  const phrase = (await Promise.all([2, 3, 4].map(at => words.nth(at).innerText()))).join(' ');
  await expect(page.getByText(`${phrase}:`)).toHaveCount(0);
});

// One kind of section (owner, 2026-11-30): the feature's view in a card capped at 2/3 of the screen with a fade. Its one
// «افتح» goes to the feature's own page, never a sheet (owner, 2026-12-03: a sheet is for coming back, a page for going).
test('a section\'s «افتح» goes to the feature\'s page, not a sheet', async ({ page }) => {
  await open(page, '/ayah?key=2:282');
  const book = page.getByRole('button', { name: 'التفسير في الكتاب' });
  await book.scrollIntoViewIfNeeded();
  await expect(page.getByRole('link', { name: 'اقرأ في الكتاب' })).toHaveCount(0);
  await book.click();
  await expect(page).toHaveURL(/\/book\?.*id=sadi/);
  await open(page, '/ayah?key=10:86');
  // Owner, 2026-12-03: the source line under the card names him (the `Sayer` type keeps a label of ours off it).
  await expect(page.getByRole('button', { name: /^المصدر: .*(السعدي|تيسير الكريم الرحمن)/ }).first()).toBeVisible();
});

// Every section is capped (owner, 2026-12-18: «كلماتها» and «البلاغة» showed a whole book entry): al-Raghib's article
// on «مثل» (al-Baqarah 17) and al-Suyuti's paragraph on Al Imran 83 stop at 2/3 of the screen; «افتح» opens the rest on
// its page.
test('«كلماتها» and «البلاغة» stop at 2/3 of the screen and open the rest on its page', async ({ page }) => {
  const sections = [
    { ayah: '2:17', card: /^المفردات للراغب، \[مثل\]$/, opens: page.getByRole('button', { name: 'الكلمة في القرآن', exact: true }), url: /\/word\?ids=/ },
    { ayah: '3:83', card: new RegExp(`^${drawn('النَّوْعُ')}`), opens: page.getByRole('button', { name: /: تعريفه وأمثلته$/ }), url: /\/term\?name=/ },
  ];
  for (const { ayah, card, opens, url } of sections) {
    await open(page, `/ayah?key=${ayah}`);
    await opens.first().scrollIntoViewIfNeeded();
    const inner = await innerHeight(page.getByTestId('feed-card').filter({ has: page.getByText(card) }).first());
    expect(inner, ayah).toBeLessThanOrEqual(Math.round(page.viewportSize()!.height * CARD_CAP_SHARE));
    await opens.first().click();
    await expect(page).toHaveURL(url);
    await expect(page.getByRole('button', { name: new RegExp(`${num(Number(ayah.split(':')[1]))} في المصحف$`) }).first()).toBeAttached();
  }
});

// Each of al-Suyuti's paragraphs on an ayah is reached from its chip (review of #1636): al-A'raf 31 has four, and the
// fourth («إيجاز الحذف») would sit under the cap's fade if all were drawn one under another.
test('every al-Suyuti paragraph on an ayah is one chip away in «البلاغة»', async ({ page }) => {
  await open(page, '/ayah?key=7:31');
  const chips = page.getByRole('tablist', { name: 'فقرات السيوطي في الآية' }).getByRole('tab');
  await chips.first().scrollIntoViewIfNeeded();
  expect(await chips.count()).toBeGreaterThan(1);
  const lastKind = shown(page.getByText(new RegExp(drawn('الْإِيجَازِ وَالْإِطْنَابِ'))));
  await expect(lastKind).toHaveCount(0);
  await chips.last().click();
  await expect(chips.last()).toHaveAttribute('aria-selected', 'true');
  await expect(lastKind.first()).toBeVisible();
});

// An entry of Ibn Qutaybah tied to no word of the ayah is not dropped: it shows under «كلماتها» on the ayah as a whole.
test('«كلماتها» keeps Ibn Qutaybah\'s entry that names no word of the ayah', async ({ page }) => {
  await open(page, '/ayah?key=2:19');
  const whole = page.getByText('غريب القرآن لابن قتيبة، على الآية', { exact: true });
  await whole.scrollIntoViewIfNeeded();
  await expect(whole).toBeVisible();
});

// A section reads every book of its kind (owner, 2026-11-30): al-Baqarah 1 has no short i'rab, only al-'Ukbari's words on it.
test.describe('with al-\'Ukbari downloaded', () => {
  test.use({ seed: { 'books-saved': ['ukbari'] } });

  test('the i\'rab section shows al-\'Ukbari on an ayah only he speaks on, with his page', async ({ page }) => {
    const entries = ukbari.entries.filter(([surah, ayah]) => surah === 2 && ayah === 1);
    await page.route(bookUrl('ukbari'), route => route.fulfill({ json: { ...ukbari, entries } }));
    await open(page, '/ayah?key=2:1');
    const credit = page.getByText(ukbariCredit(ukbariAt(ukbari, '2:1')[0]), { exact: false });
    await credit.scrollIntoViewIfNeeded();
    await expect(credit).toBeVisible();
    await expect(page.getByText('التبيان للعكبري', { exact: true })).toBeVisible();
  });
});

// The balagha section's «افتح» follows the book shown: al-Kashshaf opens his book, al-Suyuti's paragraph its term's page.
test.describe('with al-Kashshaf downloaded', () => {
  test.use({ seed: { 'books-saved': ['kashshaf'] } });

  test('the balagha section offers al-Kashshaf\'s book only while his tab is open', async ({ page }) => {
    const text = 'قوله ﴿الْحَمْدُ لِلَّهِ﴾ كلام.';
    await page.route(bookUrl('kashshaf'), route => route.fulfill({
      json: { source: { version: '2026-08-10', book: 346, from: '' }, entries: [[1, 1, 7, 1, 8, 9, text, []]] },
    }));
    await open(page, '/ayah?key=1:2');
    const kashshaf = page.getByRole('tab', { name: 'الكشاف للزمخشري' });
    await kashshaf.scrollIntoViewIfNeeded();
    await expect(page.getByRole('tab', { name: 'الإتقان للسيوطي' })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('button', { name: 'الكشاف في الكتاب' })).toHaveCount(0);
    await kashshaf.click();
    await page.getByRole('button', { name: 'الكشاف في الكتاب' }).click();
    await expect(page).toHaveURL(/\/book\?.*id=kashshaf/);
  });
});

// I'rab and balagha draw their sheets' own views on the page (owner, 2026-11-30): the word chips work in place, and
// al-Suyuti's paragraph shows with the ayah it lights.
test('the i\'rab section switches words in place, and the balagha section shows al-Suyuti\'s paragraph', async ({ page }) => {
  await open(page, '/ayah?key=1:2');
  // «كلماتها» comes before the i'rab on the page (ORDER in mobile/src/lib/ayahPage.ts), and both pick the ayah's words.
  const chips = page.getByRole('tablist', { name: 'كلمات الآية' }).last();
  await chips.scrollIntoViewIfNeeded();
  await expect(shown(page.getByText('مضاف إليه', { exact: true }))).toHaveCount(0);
  await chips.getByRole('tab', { name: 'ٱلۡعَٰلَمِينَ', exact: true }).click();
  await expect(chips.getByRole('tab', { name: 'ٱلۡعَٰلَمِينَ', exact: true })).toHaveAttribute('aria-selected', 'true');
  await expect(shown(page.getByText('مضاف إليه', { exact: true }))).toBeVisible();
  await open(page, '/ayah?key=1:3');
  const itqanParagraph = shown(page.getByText(drawn('«الصِّفَةُ»'), { exact: false }));
  await itqanParagraph.scrollIntoViewIfNeeded();
  await expect(itqanParagraph).toBeAttached();
  await expect(page.getByRole('button', { name: /^تعريف / })).toHaveCount(0);
});

test('a recited ayah opens the report containing its recitation and cites the quoted passage', async ({ page }) => {
  await open(page, '/ayah?key=2:97&at=sira');
  await expect(page.getByRole('button', { name: /حديث حميد عن أنس/ })).toBeVisible();
  await page.getByRole('button', { name: 'المصدر: سير أعلام النبلاء', exact: true }).click();
  await expect(page.getByRole('link', { name: 'مرجع خارجي، السيرة ١، ص ٢٨٨، المكتبة الشاملة', exact: true })).toBeVisible();
});

test('the ayah page shows the scene of the prophet\'s story it belongs to, and opens it', async ({ page }) => {
  await open(page, '/ayah?key=12:19&at=prophet');
  await page.getByRole('button').filter({ hasText: 'جُمْلَةِ مَتْجَرِهِمْ' }).first().click();
  await expect(page).toHaveURL(/\/scene\?prophet=yusuf&at=\d+/);
  await open(page, '/ayah?key=12:19&at=prophet');
  await page.getByRole('button', { name: 'قصة يوسف عليه السلام كاملة', exact: true }).first().click();
  await expect(page).toHaveURL(/\/prophets\/yusuf/);
});

// «المقارنة» on the ayah page is the compare page's own card (owner, 2026-12-03: no card of our making).
test('the ayah page\'s «المقارنة» draws the compare page\'s card with both ayat, opening in the compare tab', async ({ page }) => {
  await open(page, '/ayah?key=70:29');
  const go = page.getByRole('button', { name: 'افتحها في المقارنة', exact: true });
  await go.scrollIntoViewIfNeeded();
  await expect(page.getByText(new RegExp(`^${S(23)} ٥–٩$`)).first()).toBeVisible();
  await expect(page.getByText(new RegExp(`^${S(70)} ٢٩–٣٤$`)).first()).toBeAttached();
  await go.click();
  await expect(page).toHaveURL(/\/compare/);
});

// The compare page folds every card but one (owner, 2026-12-23): the comparison opened from the ayah is the open one, not the pair's first.
test('a comparison opened from an ayah is the one card open among the pair\'s folded cards', async ({ page }) => {
  await open(page, '/ayah?key=2:63');
  const go = page.getByRole('button', { name: 'افتحها في المقارنة', exact: true }).first();
  await go.scrollIntoViewIfNeeded();
  await go.click();
  await expect(page).toHaveURL(/\/compare/);
  const read = page.getByRole('button', { name: `اقرأ ${S(2)} ٦٣ في المصحف` });
  await expect.poll(async () => (await onScreen(page, read)).length).toBe(1);
  await expect(read.nth((await onScreen(page, read))[0])).toBeInViewport();
  expect(await onScreen(page, page.getByRole('button', { name: 'اطوِ البطاقة' }))).toHaveLength(1);
  expect((await onScreen(page, page.getByRole('button', { name: /^افتح مقارنة / }))).length).toBeGreaterThan(0);
});

// No hidden cap (owner rule): past the comparisons the page draws, «افتح» opens all of the surah's comparisons.
test('an ayah with more comparisons than the page draws opens the rest in the compare tab', async ({ page }) => {
  await open(page, '/ayah?key=2:82');
  const all = page.getByRole('button', { name: new RegExp(`^كل مقارنات ${S(2)}، `) });
  await all.scrollIntoViewIfNeeded();
  await all.click();
  await expect(page).toHaveURL(/\/compare/);
});

// Each ayah-page section draws the feature's own view (owner, 2026-11-30): «المتشابهات» is the tree card itself, as on the home feed, not a list of places.
test('the ayah page\'s «المتشابهات» draws the ayah\'s tree, and «افتح» opens its trees in the mutashabih tab', async ({ page }) => {
  await open(page, '/ayah?key=70:29');
  await expect(page.getByRole('button', { name: new RegExp(`^قراءة ${S(23)} `) }).first()).toBeAttached();
  await expect(page.getByText(/^تشبه: /)).toHaveCount(0);
  const go = page.getByRole('button', { name: 'افتح متشابهات الآية', exact: true }).first();
  await go.scrollIntoViewIfNeeded();
  await go.click();
  await expect(page).toHaveURL(/\/branches/);
});

// Links open in the tab you are in (owner, 2026-12-03, docs/plans/links-stay-in-tab.md): «في المصحف» and a topic row push a
// mushaf page over the ayah page, back returns to the ayah, and the reader's own saved place does not move.
test('the mushaf opens over the ayah page, back returns to it, and the saved place stays', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('reader-place', JSON.stringify({ page: 300, position: null })));
  await open(page, '/ayah?key=2:255');
  await page.getByRole('button', { name: `افتح ${S(2)} ٢٥٥ في المصحف` }).click();
  await expect(page).toHaveURL(/\/mushaf\?at=2(%3A|:)255/);
  await page.getByRole('button', { name: 'رجوع', exact: true }).click();
  await expect(page).toHaveURL(/\/ayah\?key=2(%3A|:)255/);
  const row = page.getByRole('button', { name: /^٣\. .+ ١٦٣–٢٨٣/ });
  await row.scrollIntoViewIfNeeded();
  await row.click();
  await expect(page).toHaveURL(/\/mushaf\?at=2(%3A|:)163/);
  await page.getByRole('button', { name: 'رجوع', exact: true }).click();
  await expect(page).toHaveURL(/\/ayah\?key=2(%3A|:)255/);
  expect(JSON.parse(await page.evaluate(() => localStorage.getItem('reader-place') ?? '{}')).page).toBe(300);
});

test('a source line naming many ayat keeps to one line: whole places, then «وغيرها», none cut (owner, 2026-12-04)', async ({ page }) => {
  await open(page, '/ayah?key=15:45');
  const line = page.getByRole('button', { name: new RegExp(`^المصدر: سورة .*${S(77)} ٤١$`) }).first();
  await line.scrollIntoViewIfNeeded();
  const text = line.getByText(/^سورة .*، وغيرها$/).first();
  await expect(text).toBeVisible();
  expect(await text.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
});

// Owner, 2026-12-12: a sideways swipe on the ayah page turns to the next or the previous ayah, on from a surah's last
// ayah to the next surah's first, as the mushaf turns (ui/Pager).
test('a sideways swipe on the ayah page turns to the next ayah, across the end of a surah', async ({ page }) => {
  await open(page, '/ayah?key=2:286');
  await expect(page.getByLabel(`افتح ${S(2)} ٢٨٦ في المصحف`)).toBeVisible();
  await swipePager(page, 1);
  await expect(page).toHaveURL(/key=3(%3A|:)1(&|$)/);
  await expect(page.getByLabel(`افتح ${S(3)} ١ في المصحف`)).toBeVisible();
  await swipePager(page, -1);
  await expect(page).toHaveURL(/key=2(%3A|:)286(&|$)/);
});

// The pager unmounts an ayah three pages away, so swiping back to it finds it at its top again, with the picture behind the bar.
test('an ayah left scrolled opens on its picture again, with the bar clear over it', async ({ page }) => {
  await open(page, '/ayah?key=112:1');
  const verse = page.getByLabel(`افتح ${S(112)} ١ في المصحف`);
  await expect(verse).toBeVisible();
  const arrow = () => page.getByRole('button', { name: 'رجوع', exact: true }).locator('svg').first().evaluate(svg => getComputedStyle(svg.querySelector('path') ?? svg).stroke);
  const onPicture = await arrow();
  await verse.evaluate(node => {
    let box = node.parentElement!;
    while (!/auto|scroll/.test(getComputedStyle(box).overflowY)) box = box.parentElement!;
    box.scrollTop = 900;
  });
  await expect.poll(arrow).not.toBe(onPicture);
  const swipeTo = async (by: number, key: string) => {
    await swipePager(page, by);
    await expect(page).toHaveURL(new RegExp(`key=${key.replace(':', '(%3A|:)')}(&|$)`));
  };
  for (const key of ['111:5', '111:4', '111:3']) await swipeTo(-1, key);
  await expect(verse).toHaveCount(0);
  for (const key of ['111:4', '111:5', '112:1']) await swipeTo(1, key);
  await expect(verse).toBeVisible();
  await expect.poll(arrow).toBe(onPicture);
});

// «معانيها في القرآن» on the word page (owner, 2026-12-18): Ibn Qutaybah's meanings of the word, one place at a time behind
// its chip, in a card that stops at 2/3 of the screen; the band over the ayah takes the picked place to the mushaf. «زوج» has the most places.
test('«معانيها في القرآن» shows one place at a time and stops at the cap', async ({ page }) => {
  await open(page, '/word?ids=141');
  const head = page.getByRole('heading', { name: 'معانيها في القرآن', exact: true });
  await head.scrollIntoViewIfNeeded();
  const card = page.getByTestId('feed-card').filter({ has: page.getByRole('tablist', { name: 'مواضع معانيها' }) }).first();
  const places = card.getByRole('tab');
  await expect.poll(() => places.count()).toBeGreaterThan(1);
  expect(await innerHeight(card)).toBeLessThanOrEqual(Math.round(page.viewportSize()!.height * CARD_CAP_SHARE));
  expect(await scrollersIn(card)).toBe(0);
  const last = places.last();
  await last.click();
  await expect(last).toHaveAttribute('aria-selected', 'true');
  const place = (await last.textContent())!.replace(/\s*\(.*\)$/, '').trim();
  await expect(card.getByRole('heading', { name: place, exact: true })).toBeVisible();
  await expect(card.getByText(/^معناها:/)).toHaveCount(1);
});

// A card never scrolls inside (owner, 2026-12-18): al-A'raf 109 sits in a tree with more places than its card holds, so
// its matrix stops at the cap and fades, its tree with a leaf's ayat open does too, and «افتح متشابهات الآية» leads on.
test('a tree card on the ayah page stops at the cap and scrolls nothing inside, as its matrix or as its tree with its ayat open', async ({ page }) => {
  await open(page, '/ayah?key=7:109');
  const opens = page.getByRole('button', { name: 'افتح متشابهات الآية' });
  await opens.first().scrollIntoViewIfNeeded();
  const post = opens.first().locator('xpath=ancestor::div[.//*[@role="heading"][normalize-space()="المتشابهات"]][1]');
  const body = post.getByTestId('tree-card-body');
  expect((await body.boundingBox())!.height).toBeLessThanOrEqual(Math.round(page.viewportSize()!.height * CARD_CAP_SHARE));
  await expect.poll(() => scrollersIn(post)).toBe(0);
  await post.getByRole('button', { name: 'عرض الشجرة' }).first().click();
  await expect(post.getByRole('button', { name: 'عرض المصفوفة' }).first()).toBeVisible();
  await post.getByRole('button', { name: new RegExp(`^${S(7)} ${num(109)}`) }).first().click();
  await expect(post.getByRole('button', { name: `قارن ${S(7)} ${num(109)}` })).toBeAttached();
  await expect.poll(() => scrollersIn(post)).toBe(0);
  expect((await body.boundingBox())!.height).toBeLessThanOrEqual(Math.round(page.viewportSize()!.height * CARD_CAP_SHARE));
});

// An ayah repeated word for word is drawn once, with every place it stands in (owner, 2026-12-18): «فبأي آلاء ربكما تكذبان»
// is one row naming its 31 places in al-Rahman, not 31 rows.
test('a refrain stands once in the matrix, naming all its places', async ({ page }) => {
  await open(page, '/ayah?key=55:13');
  const opens = page.getByRole('button', { name: 'افتح متشابهات الآية' });
  await opens.first().scrollIntoViewIfNeeded();
  const post = opens.first().locator('xpath=ancestor::div[.//*[@role="heading"][normalize-space()="المتشابهات"]][1]');
  const row = post.getByRole('button', { name: new RegExp(`^${S(55)} ${num(13)}، `) });
  await expect(row).toHaveCount(1);
  expect((await row.getAttribute('aria-label'))!.split('، ').length).toBeGreaterThan(2);
  await expect(post.getByRole('button', { name: new RegExp(`^${S(55)} [٠-٩]+$`) })).toHaveCount(0);
});

// One record shown once (owner, 2026-12-19): when both sides of a compare card say the same words, the card draws them once and names every place.
test('a compare card whose two sides say the same words draws them once, naming every place', async ({ page }) => {
  await open(page, '/ayah?key=55:13');
  const go = page.getByRole('button', { name: 'افتحها في المقارنة', exact: true });
  await go.scrollIntoViewIfNeeded();
  const card = go.locator('xpath=ancestor::div[.//*[@role="heading"]][1]');
  await expect(card.getByRole('heading', { name: new RegExp(`^\\S+ ${num(13)}، ${num(16)}، `) })).toHaveCount(1);
  await expect(card.getByRole('heading')).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'التحريك، القراءة' }).filter({ visible: true })).toHaveCount(0);
});

// Every card stops at the cap (owner, 2026-12-18). The walk over the screens opens a short ayah, so the i'rab's chips ran
// to 1434pt on the longest one unseen.
test('every section of the longest ayah stops at the cap or says why it is drawn whole', async ({ page }) => {
  await open(page, '/ayah?key=2:282');
  await expect(shown(page.getByRole('heading', { name: 'مسار السورة', exact: true }))).toBeVisible();
  await expect(shown(page.getByRole('heading', { name: 'الإعراب', exact: true }))).toBeVisible();
  await expect.poll(() => tallCards(page, Math.round(page.viewportSize()!.height * CARD_CAP_SHARE))).toEqual([]);
});

test('the ayah page distinguishes complementary place and time from competing accounts', async ({ page }) => {
  await open(page, '/ayah?key=5:6&at=place');
  await expect(shown(page.getByText('البيداء، غزوة بني المصطلق', { exact: true }))).toBeVisible();
  await open(page, '/ayah?key=16:126&at=place');
  await expect(shown(page.getByText('أحد، فتح مكة، على خلاف', { exact: true }))).toBeVisible();
});
