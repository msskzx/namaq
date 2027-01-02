import { doorTo, expect, innerHeight, onScreen, open, scrollersIn, shown, swipePager, test } from './fixtures';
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
  await open(page, '/ayah-part?key=43:79&part=words');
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
  await open(page, '/ayah-part?key=2:2&part=words');
  const words = page.getByRole('tablist', { name: 'كلمات الآية' }).first().getByRole('tab');
  await words.nth(3).scrollIntoViewIfNeeded();
  await words.nth(3).click();
  await expect(shown(page.getByText('غريب القرآن لابن قتيبة', { exact: true }))).toBeVisible();
  for (const at of [2, 3, 4]) await expect(words.nth(at)).toHaveAttribute('aria-selected', 'true');
  await expect(words.nth(1)).toHaveAttribute('aria-selected', 'false');
  const phrase = (await Promise.all([2, 3, 4].map(at => words.nth(at).innerText()))).join(' ');
  await expect(page.getByText(`${phrase}:`)).toHaveCount(0);
});

// Everything on the ayah page is a card (owner, 2026-12-31): the tafsir first, which opens the book itself at the ayah,
// with no page of ours between; a card takes you somewhere, a button does something to the ayah.
test('the tafsir card opens al-Sa\'di\'s book at the ayah, and the ayah\'s buttons are the four that act on it', async ({ page }) => {
  await open(page, '/ayah?key=2:282');
  const cards = shown(page.getByRole('link', { name: /^(تفسيرها|كلماتها|إعرابها|في المصحف)/ }));
  await expect(cards.first()).toHaveAccessibleName(doorTo('تفسيرها'));
  await expect(cards.last()).toHaveAccessibleName(/^في المصحف، الصفحة ٤٨$/);
  for (const name of ['نسيت الآية', 'احفظ الآية', 'دوّن عن الآية', 'شارك']) await expect(shown(page.getByRole('button', { name, exact: true })).first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'سمّع من هذه الآية' })).toHaveCount(0);
  await cards.first().click();
  await expect(page).toHaveURL(/\/book\?(?=.*id=sadi)(?=.*ayah=2(%3A|:)282)/);
});

test('from the cave ayah to Abu Bakr\'s page, and from an ayah with several people to all of them', async ({ page }) => {
  await open(page, '/ayah?key=9:40');
  await shown(page.getByRole('link', { name: /^من تشير إليه، أبو بكر/ })).first().click();
  await expect(page).toHaveURL(/\/person\?slug=abu-bakr-as-siddiq/);
  await open(page, '/ayah?key=6:52');
  await shown(page.getByRole('link', { name: doorTo('فيمن نزلت') })).first().click();
  await expect(page).toHaveURL(/\/ayah-part\?(?=.*part=people)/);
  await expect(page.getByRole('button', { name: /^افتح / }).filter({ visible: true })).toHaveCount(3);
});

// Reciting left the ayah's buttons (owner, 2026-12-31): the mushaf opens with the ayah selected, and recites from it.
test('the mushaf card opens with the ayah selected, so reciting there starts from it', async ({ page }) => {
  await open(page, '/ayah?key=2:255');
  await shown(page.getByRole('link', { name: /^في المصحف/ })).first().click();
  await expect(page).toHaveURL(/\/mushaf\?at=2(%3A|:)255/);
  // The reciting stands on the page itself: the ayah before stays readable, and the picked one is covered from its first word.
  const inked = (word: string) => page.evaluate(text => [...document.querySelectorAll('span, div')]
    .filter(node => !node.children.length && node.textContent?.normalize().trim() === text.normalize() && !node.closest('[aria-hidden="true"]') && getComputedStyle(node).color !== 'rgba(0, 0, 0, 0)').length, word);
  await expect.poll(() => inked('ٱلۡحَيُّ')).toBe(1);
  await shown(page.getByRole('button', { name: /^تسميع/ })).first().click();
  await expect(shown(page.getByText(`الآية ٢٥٥ من سورة ${S(2)}`, { exact: true })).first()).toBeVisible();
  await expect(page.getByRole('radio')).toHaveCount(0);
  await shown(page.getByRole('button', { name: 'ابدأ التسميع' })).first().click();
  await expect.poll(() => inked('ٱلۡحَيُّ')).toBe(0);
  expect(await inked('شَفَٰعَةٞۗ')).toBe(1);
});

// Every section is capped (owner, 2026-12-18: «كلماتها» and «البلاغة» showed a whole book entry): al-Raghib's article
// on «مثل» (al-Baqarah 17) and al-Suyuti's paragraph on Al Imran 83 stop at 2/3 of the screen; «افتح» opens the rest on
// its page.
test('«كلماتها» and «البلاغة» stop at 2/3 of the screen and open the rest on its page', async ({ page }) => {
  const sections = [
    { ayah: '2:17', part: 'words', card: /^المفردات للراغب، \[مثل\]$/, opens: page.getByRole('button', { name: 'الكلمة في القرآن', exact: true }), url: /\/word\?ids=/ },
    { ayah: '3:83', part: 'balagha', card: new RegExp(`^${drawn('النَّوْعُ')}`), opens: page.getByRole('button', { name: /: تعريفه وأمثلته$/ }), url: /\/term\?name=/ },
  ];
  for (const { ayah, part, card, opens, url } of sections) {
    await open(page, `/ayah-part?key=${ayah}&part=${part}`);
    await opens.first().scrollIntoViewIfNeeded();
    const inner = await innerHeight(page.getByTestId('feed-card').filter({ has: page.getByText(card) }).first());
    expect(inner, ayah).toBeLessThanOrEqual(Math.round(page.viewportSize()!.height * CARD_CAP_SHARE));
    await opens.first().click();
    await expect(page).toHaveURL(url);
  }
});

// Each of al-Suyuti's paragraphs on an ayah is reached from its chip (review of #1636): al-A'raf 31 has four, and the
// fourth («إيجاز الحذف») would sit under the cap's fade if all were drawn one under another.
test('every al-Suyuti paragraph on an ayah is one chip away in «البلاغة»', async ({ page }) => {
  await open(page, '/ayah-part?key=7:31&part=balagha');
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
  await open(page, '/ayah-part?key=2:19&part=words');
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
    await open(page, '/ayah-part?key=2:1&part=irab');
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
    await open(page, '/ayah-part?key=1:2&part=balagha');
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
  await open(page, '/ayah-part?key=1:2&part=irab');
  const chips = page.getByRole('tablist', { name: 'كلمات الآية' }).last();
  await chips.scrollIntoViewIfNeeded();
  await expect(shown(page.getByText('مضاف إليه', { exact: true }))).toHaveCount(0);
  await chips.getByRole('tab', { name: 'ٱلۡعَٰلَمِينَ', exact: true }).click();
  await expect(chips.getByRole('tab', { name: 'ٱلۡعَٰلَمِينَ', exact: true })).toHaveAttribute('aria-selected', 'true');
  await expect(shown(page.getByText('مضاف إليه', { exact: true }))).toBeVisible();
  await open(page, '/ayah-part?key=1:3&part=balagha');
  const itqanParagraph = shown(page.getByText(drawn('«الصِّفَةُ»'), { exact: false }));
  await itqanParagraph.scrollIntoViewIfNeeded();
  await expect(itqanParagraph).toBeAttached();
  await expect(page.getByRole('button', { name: /^تعريف / })).toHaveCount(0);
});

test('an ayah of a prophet\'s story opens its scene when it is told, and the whole story when it is not', async ({ page }) => {
  await open(page, '/ayah?key=12:19');
  await shown(page.getByRole('link', { name: /^قصتها، يوسف/ })).first().click();
  await expect(page).toHaveURL(/\/scene\?prophet=yusuf&at=\d+/);
  await open(page, '/ayah?key=12:20');
  await shown(page.getByRole('link', { name: /^قصتها، يوسف/ })).first().click();
  await expect(page).toHaveURL(/\/prophets\/yusuf/);
});

// «المقارنة» on the ayah page is the compare page's own card (owner, 2026-12-03: no card of our making).
test('the ayah page\'s «المقارنة» draws the compare page\'s card with both ayat, opening in the compare tab', async ({ page }) => {
  await open(page, '/ayah-part?key=70:29&part=compare');
  const go = page.getByRole('button', { name: 'افتحها في المقارنة', exact: true });
  await go.scrollIntoViewIfNeeded();
  await expect(page.getByText(new RegExp(`^${S(23)} ٥–٩$`)).first()).toBeVisible();
  await expect(page.getByText(new RegExp(`^${S(70)} ٢٩–٣٤$`)).first()).toBeAttached();
  await go.click();
  await expect(page).toHaveURL(/\/compare/);
});

// The compare page folds every card but one (owner, 2026-12-23): the comparison opened from the ayah is the open one, not the pair's first.
test('a comparison opened from an ayah is the one card open among the pair\'s folded cards', async ({ page }) => {
  await open(page, '/ayah-part?key=2:63&part=compare');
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
  await open(page, '/ayah-part?key=2:82&part=compare');
  const all = page.getByRole('button', { name: new RegExp(`^كل مقارنات ${S(2)}، `) });
  await all.scrollIntoViewIfNeeded();
  await all.click();
  await expect(page).toHaveURL(/\/compare/);
});

test('the ayah page\'s «متشابهاتها» opens the ayah\'s trees in the mutashabih tab', async ({ page }) => {
  await open(page, '/ayah?key=70:29');
  await shown(page.getByRole('link', { name: 'متشابهاتها' })).first().click();
  await expect(page).toHaveURL(/\/branches/);
  await expect(page.getByRole('button', { name: new RegExp(`^قراءة ${S(23)} `) }).first()).toBeAttached();
});

// Links open in the tab you are in (owner, 2026-12-03, docs/plans/links-stay-in-tab.md): «في المصحف» and a topic row push a
// mushaf page over the ayah page, back returns to the ayah, and the reader's own saved place does not move.
test('the mushaf opens over the ayah page, back returns to it, and the saved place stays', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('reader-place', JSON.stringify({ page: 300, position: null })));
  await open(page, '/ayah?key=2:255');
  await shown(page.getByRole('link', { name: /^في المصحف/ })).first().click();
  await expect(page).toHaveURL(/\/mushaf\?at=2(%3A|:)255/);
  await page.getByRole('button', { name: 'رجوع', exact: true }).click();
  await expect(page).toHaveURL(/\/ayah\?key=2(%3A|:)255/);
  await shown(page.getByRole('link', { name: 'مسار السورة' })).first().click();
  await expect(page).toHaveURL(/\/ayah-part\?/);
  const row = page.getByRole('button', { name: /^٣\. .+ ١٦٣–٢٨٣/ });
  await row.scrollIntoViewIfNeeded();
  await row.click();
  await expect(page).toHaveURL(/\/mushaf\?at=2(%3A|:)163/);
  await page.getByRole('button', { name: 'رجوع', exact: true }).click();
  await expect(page).toHaveURL(/\/ayah-part\?key=2(%3A|:)255/);
  expect(JSON.parse(await page.evaluate(() => localStorage.getItem('reader-place') ?? '{}')).page).toBe(300);
});

test('only a completed manual turn from a lookup moves the saved reading page', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('reader-place', JSON.stringify({ page: 300, position: null })));
  await open(page, '/mushaf?at=18:40');
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('reader-place') ?? '{}').page);
  const { width, height } = page.viewportSize()!;
  const drag = async (distance: number) => {
    await page.mouse.move(width * 0.22, height / 2);
    await page.mouse.down();
    await page.mouse.move(width * (0.22 + distance), height / 2, { steps: 12 });
    await page.mouse.up();
  };
  await expect(page.getByRole('button', { name: 'فهرس السور والبحث' })).toBeVisible();
  await page.mouse.move(width * 0.22, height / 2);
  await page.mouse.down();
  await page.mouse.move(width * 0.34, height / 2, { steps: 10 });
  await page.mouse.move(width * 0.25, height / 2, { steps: 20 });
  await page.mouse.up();
  expect(await saved()).toBe(300);
  await drag(0.58);
  await expect.poll(saved).toBe(299);
});

test('a source line naming many ayat keeps to one line: whole places, then «وغيرها», none cut (owner, 2026-12-04)', async ({ page }) => {
  await open(page, '/ayah-part?key=2:144&part=compare');
  const line = page.getByRole('button', { name: new RegExp(`^المصدر: سورة .*${S(2)} ١٥٠`) }).first();
  await line.scrollIntoViewIfNeeded();
  const text = line.getByText(/^سورة .*، وغيرها$/).first();
  await expect(text).toBeVisible();
  expect(await text.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
});

// Owner, 2026-12-12: a sideways swipe on the ayah page turns to the next or the previous ayah, on from a surah's last
// ayah to the next surah's first, as the mushaf turns (ui/Pager).
test('a sideways swipe on the ayah page turns to the next ayah, across the end of a surah', async ({ page }) => {
  await open(page, '/ayah?key=2:286');
  await expect(page.getByRole('heading', { name: `${S(2)} ٢٨٦`, exact: true })).toBeVisible();
  await swipePager(page, 1);
  await expect(page).toHaveURL(/key=3(%3A|:)1(&|$)/);
  await expect(page.getByRole('heading', { name: `${S(3)} ١`, exact: true })).toBeVisible();
  await swipePager(page, -1);
  await expect(page).toHaveURL(/key=2(%3A|:)286(&|$)/);
});

// The pager unmounts an ayah three pages away, so swiping back to it finds it at its top again, with the picture behind the bar.
test('an ayah left scrolled opens on its picture again, with the bar clear over it', async ({ page }) => {
  await open(page, '/ayah?key=2:282');
  const verse = page.getByRole('heading', { name: `${S(2)} ٢٨٢`, exact: true });
  await expect(verse).toBeVisible();
  const arrow = () => page.getByRole('button', { name: 'رجوع', exact: true }).locator('svg').first().evaluate(svg => getComputedStyle(svg.querySelector('path') ?? svg).stroke);
  const onPicture = await arrow();
  await verse.evaluate(node => {
    let box = node.parentElement!;
    while (!/auto|scroll/.test(getComputedStyle(box).overflowY)) box = box.parentElement!;
    box.scrollTop = box.scrollHeight;
  });
  await expect.poll(arrow).not.toBe(onPicture);
  const swipeTo = async (by: number, key: string) => {
    await swipePager(page, by);
    await expect(page).toHaveURL(new RegExp(`key=${key.replace(':', '(%3A|:)')}(&|$)`));
  };
  for (const key of ['2:281', '2:280', '2:279']) await swipeTo(-1, key);
  await expect(verse).toHaveCount(0);
  for (const key of ['2:280', '2:281', '2:282']) await swipeTo(1, key);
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



// One record shown once (owner, 2026-12-19): when both sides of a compare card say the same words, the card draws them once and names every place.
test('a compare card whose two sides say the same words draws them once, naming every place', async ({ page }) => {
  await open(page, '/ayah-part?key=55:13&part=compare');
  const go = page.getByRole('button', { name: 'افتحها في المقارنة', exact: true });
  await go.scrollIntoViewIfNeeded();
  const card = go.locator('xpath=ancestor::div[.//*[@role="heading"]][1]');
  await expect(card.getByRole('heading', { name: new RegExp(`^\\S+ ${num(13)}، ${num(16)}، `) })).toHaveCount(1);
  await expect(card.getByRole('heading')).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'التحريك، القراءة' }).filter({ visible: true })).toHaveCount(0);
});

// Every card stops at the cap (owner, 2026-12-18). The walk over the screens opens a short ayah, so the i'rab's chips ran
// to 1434pt on the longest one unseen.
for (const part of ['words', 'irab', 'balagha', 'topic']) {
  test(`«${part}» of the longest ayah stops at the cap or says why it is drawn whole`, async ({ page }) => {
    await open(page, `/ayah-part?key=2:282&part=${part}`);
    await expect(page.getByTestId('feed-card').filter({ visible: true }).first()).toBeVisible();
    await expect.poll(() => tallCards(page, Math.round(page.viewportSize()!.height * CARD_CAP_SHARE))).toEqual([]);
  });
}

test('the ayah page distinguishes complementary place and time from competing accounts', async ({ page }) => {
  await open(page, '/ayah-part?key=5:6&part=place');
  await expect(shown(page.getByText('البيداء، غزوة بني المصطلق', { exact: true }))).toBeVisible();
  await open(page, '/ayah-part?key=16:126&part=place');
  await expect(shown(page.getByText('أحد، فتح مكة، على خلاف', { exact: true }))).toBeVisible();
});
