import { TIES_SIZES } from '../../shared/video/tiesVideo';
import type { Locator, Page } from '@playwright/test';
import { doorTo, drag, expect, middle, open, openSource, shown, tab, tapOutside, test, loose, named, swipePager } from './fixtures';
import { mushafMarkOrder as drawn } from '../../shared/quran/quranText/markOrder';
import { openContent, people } from '../phoneContent';
import { laqabFacts, type NameFact } from '../../shared/tarajimNames';
import type { AppPerson } from '../../shared/tarajim';
import { bookUrl } from '../../shared/books';

test.beforeAll(async () => { await openContent(); });

// The tarajim tab (owner, 2026-11-18; a hub since 2026-11-19, the full list on its own page): only the people whose Siyar
// entry is converted, each with a page built from the entry, and the nasab tree where lines meet.
// Owner, 2026-12-23: the hub names nobody but the Prophet ﷺ; a group's people are inside it, and its own title is not said again on each card.
test('the tarajim tab names no person but the Prophet ﷺ, and a group opens on its own people', async ({ page }) => {
  await open(page, '/tarajim');
  await expect(page.getByRole('link', { name: /^محمد رسول الله ﷺ/ })).toBeVisible();
  const names = await page.getByRole('link').evaluateAll(links => links.map(link => link.getAttribute('aria-label') ?? link.textContent ?? ''));
  const bare = (text: string) => text.replace(/[\u064B-\u0652\u0670]/gu, '');
  expect(people.filter(person => person.slug !== 'prophet-muhammad' && names.some(name => bare(name).includes(bare(person.name)))).map(person => person.name)).toEqual([]);
  await page.getByRole('link', { name: doorTo('العشرة المبشرون') }).click();
  await expect(page.getByRole('heading', { name: named('العشرة المبشرون بالجنة') })).toBeVisible();
  await expect(page.getByRole('link', { name: loose(/^عمر بن الخطاب، الفاروق/) })).toBeVisible();
  await expect(page.getByRole('link', { name: loose(/من العشرة/) })).toHaveCount(0);
  await expect(page.getByRole('link', { name: loose(/^حمزة بن عبد المطلب/) })).toHaveCount(0);
});

test('the tarajim tab opens the list of converted people, filters by title, and opens a person', async ({ page }) => {
  await open(page, '/');
  await tab(page, 'التراجم').click();
  await page.getByRole('link', { name: /^كل التراجم/ }).click();
  await expect(page.getByRole('link', { name: loose(/^الزبير بن العوام/) })).toBeVisible();
  await page.getByRole('button', { name: named('العشرة المبشرون بالجنة') }).click();
  await expect(page.getByRole('link', { name: loose(/^طلحة بن عبيد الله/) })).toBeVisible();
  await expect(page.getByRole('link', { name: loose(/^حمزة بن عبد المطلب/) })).toHaveCount(0);
  await page.getByRole('button', { name: 'الكل' }).click();
  await page.getByPlaceholder('ابحث في التراجم', { exact: true }).fill('صفية');
  await expect(page.getByRole('link', { name: loose(/^صفية بنت عبد المطلب/) })).toBeVisible();
  await expect(page.getByRole('link', { name: loose(/^الزبير بن العوام/) })).toHaveCount(0);

  await page.getByRole('link', { name: loose(/^صفية بنت عبد المطلب/) }).click();
  await expect(page).toHaveURL(/\/person\?slug=safiyyah-bint-abd-al-muttalib/);
  await expect(page.getByRole('heading', { name: named('صفية بنت عبد المطلب') }).first()).toBeVisible();
  await page.getByRole('link', { name: doorTo('صلاتها') }).click();
  // Her son has a page too: his node on her ties ring opens it.
  await page.getByRole('link', { name: loose(/^ابنها: الزبير/) }).click();
  await expect(page).toHaveURL(/slug=az-zubayr-ibn-al-awwam/);
  await expect(page.getByRole('link', { name: doorTo('مناقبه') })).toBeVisible();
});

// Owner, 2026-12-31: a sideways swipe on a person's page turns to the next person in the list the page was opened from.
test('a sideways swipe on a person page turns to the next person of the list it was opened from', async ({ page }) => {
  await open(page, '/person?slug=prophet-muhammad');
  await swipePager(page, 1);
  await expect(page).toHaveURL(/slug=abu-bakr-as-siddiq/);

  await open(page, '/people?title=mother-of-believers');
  const links = page.getByRole('link').filter({ has: page.getByTestId('title-seal') });
  await expect(links.nth(1)).toBeVisible();
  const second = (await links.nth(1).getAttribute('aria-label'))!.split('،')[0];
  await links.first().click();
  await expect(page).toHaveURL(/\/person\?slug=/);
  await swipePager(page, 1);
  await expect(page.getByRole('heading', { name: second, exact: true }).first()).toBeVisible();
});

test('the nasab tree shows where two lines meet', async ({ page }) => {
  await open(page, '/nasab?slug=al-abbas-ibn-abd-al-muttalib');
  // One person's line is his nasab as text, never drawn (owner, 2026-11-23); the tree comes with a second.
  await expect(page.getByRole('button', { name: /^(النص|الرسم)$/ })).toHaveCount(0);
  await expect(page.getByText(loose(/^العباس بن عبد المطلب بن هاشم/))).toBeVisible();
  await page.getByRole('button', { name: 'أضف' }).click();
  await page.getByRole('button', { name: 'رسول الله ﷺ' }).click();
  // The drawing first (owner, 2026-11-20); where they meet is the text.
  await expect(page.getByRole('link', { name: 'رسول الله ﷺ' })).toBeVisible();
  await page.getByRole('button', { name: 'أظهر بقية النسب' }).click();
  await expect(page.getByText('هاشم', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'أخفِ بقية النسب' }).click();
  await expect(page.getByText('هاشم', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'النص' }).click();
  await expect(page.getByText('يلتقيان في: عبد المطلب')).toBeVisible();
  // How the names were gathered is said in the sources, not under the drawing (owner, 2026-12-05).
  const note = page.getByText(loose(/^الأسماء كما في نسب كل علَم في سير أعلام النبلاء/));
  await expect(note).toHaveCount(0);
  await openSource(page);
  await expect(note).toBeVisible();
});

// The hub's «النسب» opens the nasab page on the Prophet ﷺ, Abu Bakr and Umar, with no search over it (owner, 2026-12-04:
// it opened straight onto the search); «أضف» opens the search of people, and a pick joins the tree.
test('the tarajim hub opens the nasab on the Prophet ﷺ, Abu Bakr and Umar, and «أضف» adds another', async ({ page }) => {
  await open(page, '/');
  await tab(page, 'التراجم').click();
  await page.getByRole('link', { name: /^النسب/ }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('textbox', { name: 'ابحث في التراجم' })).toHaveCount(0);
  // The home tab stays drawn under the nasab page, hidden from VoiceOver, and its feed may hold a nasab card of the same
  // people on some days (the Prophet ﷺ and Khadija on 2026-12-18), so the checks read only the shown page.
  // A box stands alone, so it names Abu Bakr's father in the nominative: «أبو قحافة», never «أبي قحافة».
  await expect(shown(page.getByText(/^أبو قحافة/))).toBeVisible();
  await expect(shown(page.getByText(/^الخطاب/)).first()).toBeVisible();
  // Each box names him as he is known, with his own name under it only when it differs (owner, 2026-12-26).
  for (const known of ['رسول الله ﷺ، محمد ﷺ', 'أبو بكر الصديق، عبد الله', 'عمر بن الخطاب']) await expect(shown(page.getByRole('link', { name: known, exact: true }))).toBeVisible();
  await page.getByRole('button', { name: 'أضف' }).click();
  // The hub under it keeps its own top-bar search of the same name; the picker's is in the sheet.
  await page.getByRole('dialog').getByRole('textbox', { name: 'ابحث في التراجم' }).fill('عثمان');
  await page.getByRole('button', { name: named('عثمان بن عفان', false) }).click();
  await expect(shown(page.getByText(/^عفان/)).first()).toBeVisible();
});

// Under the tree each drawn person's recorded ties (spouse, cousin, companionship) whose lines meet his; a tap draws that pair
// in place of the drawing, two at a time, never adding (owner, 2026-12-06). A father and his child are one line, so not offered.
test('the nasab page offers a drawn person\'s ties, and a tap draws that pair instead', async ({ page }) => {
  await open(page, '/nasab?slug=prophet-muhammad,abu-bakr-as-siddiq');
  await expect(page.getByRole('button', { name: /^ارسم نسب أبو بكر/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'ارسم نسب رسول الله ﷺ والزبير بن العوام' }).click();
  await expect(page).toHaveURL(/\/nasab/);
  await expect(page.getByText(/^الزبير بن العوام ابنُ عمةِ رسول الله ﷺ/)).toBeVisible();
  await expect(page.getByText(/^أبو قحافة/)).toHaveCount(0);
  await expect(page.getByRole('button', { name: /^ارسم نسب الزبير بن العوام وأسماء بنت أبي بكر/ })).toBeVisible();
  // People leave the drawing by the × on their own box (owner, 2026-12-26).
  await page.getByRole('button', { name: 'إزالة رسول الله ﷺ' }).click();
  // The last one too, and the page then asks for a person (owner, 2026-12-31).
  await page.getByRole('button', { name: /^إزالة الزبير/ }).click();
  await expect(page.getByText('أضف علمًا لترى نسبه.')).toBeVisible();
  await expect(page.getByRole('button', { name: /^إزالة/ })).toHaveCount(0);
});

// A relative the entry names who has no page looks like everyone else (owner, 2026-11-22): a tap opens the sentence
// that names him, with its page, on the ring and in the text view alike.
test('a relative with no page opens the sentence that names him', async ({ page }) => {
  await open(page, '/person-part?slug=jabr-ibn-atik&part=ties');
  // «وَلَهُ أَوْلاَدٌ» does not say a son or a daughter, so the tie is «ولده», the word for either (#1395).
  await page.getByRole('button', { name: 'ولده: عتيك', exact: true }).click();
  await expect(page.getByRole('dialog').getByText(/وَلَهُ أَوْلاَدٌ/)).toBeVisible();
  await tapOutside(page);
  await expect(page.getByRole('dialog')).toHaveCount(0);

  await page.getByRole('button', { name: 'النص', exact: true }).last().click();
  await page.getByRole('button', { name: 'عتيك', exact: true }).click();
  await expect(page.getByRole('dialog').getByText(/وَلَهُ أَوْلاَدٌ/)).toBeVisible();
});

// The people graph (owner, 2026-11-18; sketch tarajim-app/graph/sketch2-dark.png): one person in the middle with his ties.
// A name opens its person wherever it is drawn (owner, 2027-01-02), so the drawing no longer moves to a relative.
test('the ties view draws a person with his ties and opens a relative', async ({ page }) => {
  await open(page, '/person?slug=az-zubayr-ibn-al-awwam');
  await page.getByRole('link', { name: doorTo('صلاته') }).click();
  await page.getByRole('button', { name: 'افتح صلاته' }).click();
  await expect(page).toHaveURL(/\/ties\?slug=az-zubayr-ibn-al-awwam/);
  await expect(page.getByRole('heading', { name: named('الزبير بن العوام') })).toBeVisible();
  await page.getByRole('link', { name: loose(/^أمه: صفية/) }).click();
  await expect(page).toHaveURL(/\/person\?slug=safiyyah-bint-abd-al-muttalib/);
});

// One page for a person's ties and the ties between people (owner, 2026-12-18): «أضف» on his ties draws the chain to the one
// picked, from a list with no keyboard, and taking that one off brings his ring back.
test('the ties page adds a person and draws the chain between them', async ({ page }) => {
  await open(page, '/ties?slug=abu-bakr-as-siddiq');
  await page.getByRole('button', { name: 'أضف' }).click();
  await expect(page.getByRole('dialog').getByRole('textbox', { name: 'ابحث في التراجم' })).not.toBeFocused();
  await page.getByRole('dialog').getByRole('button', { name: loose(/^عمر بن الخطاب/) }).click();
  await expect(page.getByRole('button', { name: named('إزالة عمر بن الخطاب') })).toBeVisible();
  await expect(page.getByRole('button', { name: loose(/^أبوه: عثمان/) })).toHaveCount(0);
  await expect(page.getByRole('button', { name: loose(/^أم كلثوم زوجةُ عمر/) })).toBeVisible();
  await page.getByRole('button', { name: named('إزالة عمر بن الخطاب') }).click();
  await expect(page.getByRole('button', { name: loose(/^أبوه: عثمان/) })).toBeVisible();
});

// One person alone can be taken off and another looked for (owner, 2027-01-02).
test('the ties page lets its only person go for another', async ({ page }) => {
  await open(page, '/ties?slug=abu-bakr-as-siddiq');
  await page.getByRole('button', { name: named('إزالة أبو بكر الصديق') }).click();
  await expect(page.getByText(/^اختر شخصًا لترى صلاته/)).toBeVisible();
  await page.getByRole('button', { name: 'أضف' }).click();
  await page.getByRole('dialog').getByRole('button', { name: loose(/^عمر بن الخطاب/) }).click();
  await expect(page.getByRole('button', { name: named('إزالة عمر بن الخطاب') })).toBeVisible();
  await expect(page.getByRole('button', { name: loose(/^أبوه: الخطاب/) })).toBeVisible();
});

// The page opens on five people, so one press takes them all off; one alone goes with its own × (owner, 2027-01-02).
test('the ties page clears everyone at once, from two people on', async ({ page }) => {
  await open(page, '/between?slugs=abu-bakr-as-siddiq,aisha-bint-abi-bakr,asma-bint-abi-bakr');
  const clear = page.getByRole('button', { name: 'امسح الكل' });
  await expect(clear).toBeVisible();
  await page.getByRole('button', { name: named('إزالة أسماء بنت أبي بكر') }).click();
  await expect(clear).toBeVisible();
  await page.getByRole('button', { name: named('إزالة عائشة بنت أبي بكر') }).click();
  await expect(clear).toHaveCount(0);

  await open(page, '/between');
  await clear.click();
  await expect(page.getByText(/^اختر شخصًا لترى صلاته/)).toBeVisible();
  await expect(page.getByRole('button', { name: /^إزالة/ })).toHaveCount(0);
});

// Asma has two sons named Awn, one from Ja'far and one from Ali, and two places in the book name the first (owner, 2027-01-02).
test('the ring names a son with his father, and his tie shows the words of each place apart', async ({ page }) => {
  await open(page, '/ties?slug=asma-bint-umays');
  await page.getByRole('button', { name: /^أولادها/ }).click();
  await expect(page.getByText('عون بن علي', { exact: true })).toBeVisible();
  const awn = page.getByText('عون بن جعفر', { exact: true });
  await awn.click({ delay: 900 });
  const sheet = page.getByRole('dialog');
  await expect(sheet.getByText('قال الواقدي:')).toBeVisible();
  await expect(sheet.getByText('قال الذهبي:')).toBeVisible();
  await expect(sheet.getByText(/^«[^«»]+»$/)).toHaveCount(2);
});

// Round her father a daughter is named alone (owner, 2026-11-23), even where her nasab gives his kunya in the genitive and
// without his laqab: «عائشة بنت أبي بكر» round «أبو بكر الصديق» is «عائشة».
test('the ring names a child without the father in the middle', async ({ page }) => {
  await open(page, '/person-part?slug=abu-bakr-as-siddiq&part=ties');
  // The link still reads her whole name aloud; the drawing shows her name alone.
  await expect(page.getByRole('link', { name: named('بنته: عائشة بنت أبي بكر') })).toHaveText(named('عائشة'));
  await expect(page.getByRole('link', { name: named('ابنه: محمد بن أبي بكر الصديق') })).toHaveText(named('محمد'));
  // His line to the Prophet ﷺ says what he was, «صحابي», with its arrow from him (owner, 2026-11-23); the key below names it too.
  await expect(page.getByText('صحابي', { exact: true }).first()).toBeVisible();
});

// Someone with no tie to the others is not in the drawing, so the page moves to the name under it and lights its edge (owner, 2027-01-02).
test('the ties page shows where a person with no tie went', async ({ page }) => {
  await open(page, '/between?slugs=abu-bakr-as-siddiq,aisha-bint-abi-bakr,asma-bint-abi-bakr,az-zubayr-ibn-al-awwam,abdullah-ibn-az-zubayr');
  await page.getByRole('button', { name: 'أضف' }).click();
  await page.getByRole('dialog').getByRole('textbox', { name: 'ابحث في التراجم' }).fill('بلال بن رباح');
  await page.getByRole('dialog').getByRole('button', { name: loose(/^بلال بن رباح/) }).first().click();
  await expect(page.getByRole('link', { name: named('بلال بن رباح') })).toBeInViewport();
  await expect(page.getByTestId('just-added')).toHaveCSS('opacity', '1');
  await expect(page.getByTestId('just-added')).toHaveCSS('opacity', '0');
  await page.getByRole('button', { name: named('إزالة بلال بن رباح') }).click();
  await expect(page.getByText(/^من غير قرابة/)).toHaveCount(0);

  // Someone added with a tie, whose kind is hidden later, was not just added.
  await open(page, '/between?slugs=prophet-muhammad,aisha-bint-abi-bakr,abu-bakr-as-siddiq');
  await page.getByRole('button', { name: 'أضف' }).click();
  await page.getByRole('dialog').getByRole('textbox', { name: 'ابحث في التراجم' }).fill('حفصة');
  await page.getByRole('dialog').getByRole('button', { name: loose(/^حفصة/) }).first().click();
  await expect(page.getByTestId('just-added')).toHaveCount(1);
  await page.getByRole('button', { name: 'اختر العلاقات التي تظهر' }).click();
  for (const kind of ['الأزواج', 'الآباء والأبناء']) await page.getByRole('dialog').getByRole('button', { name: kind }).click();
  await expect(page.getByText(/^من غير صلة بالباقين|^لا صلة/)).toBeVisible();
  await expect(page.getByTestId('just-added')).toHaveCount(0);
});

// «أب» and «ابن» tell a father from a son without reading the arrow (owner, 2027-01-01).
test('the ring calls a father «أب»', async ({ page }) => {
  await open(page, '/ties?slug=abu-bakr-as-siddiq');
  await expect(page.getByText('أب', { exact: true })).toHaveCount(1);
});

// A father's name is left out only while he is drawn and joined to his child (owner, 2027-01-02).
test('between keeps the father in a name until he is drawn beside his child', async ({ page }) => {
  const aisha = page.getByRole('link', { name: named('عائشة بنت أبي بكر') });
  await open(page, '/ties?slugs=aisha-bint-abi-bakr,abd-al-rahman-ibn-abi-bakr');
  await expect(aisha).toHaveText(named('عائشة بنت أبي بكر'));
  await open(page, '/ties?slugs=aisha-bint-abi-bakr,abd-al-rahman-ibn-abi-bakr,abu-bakr-as-siddiq');
  await expect(aisha).toHaveText(named('عائشة'));
});

// The page opens on people, never on its search (owner, 2026-12-04): from the hub on the Prophet ﷺ, Aisha, Hafsa, Abu Bakr
// and Umar; from a person's page on that person and the Prophet ﷺ. The search waits for «أضف».
test('between opens on people, not on its search', async ({ page }) => {
  await open(page, '/');
  await tab(page, 'التراجم').click();
  await page.getByRole('link', { name: 'العلاقات' }).click();
  await expect(page.getByRole('link', { name: loose(/^عائشة/) }).first()).toBeVisible();
  await expect(page.getByRole('link', { name: loose(/^حفصة/) }).first()).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('textbox', { name: 'ابحث في التراجم' })).toHaveCount(0);

  await open(page, '/between?slugs=az-zubayr-ibn-al-awwam');
  await expect(page.getByRole('link', { name: /^رسول الله ﷺ/ }).first()).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('button', { name: 'أضف' }).click();
  await expect(page.getByRole('dialog').getByRole('textbox', { name: 'ابحث في التراجم' })).toBeVisible();
});

// Every two people added are tied when the ties say so, not only those tied to the first (owner, 2026-12-04): the first
// one here has no tie, and the sisters are still drawn, with her named under the drawing; Abu Bakr and Sa'd share no
// family, so the page offers their companionship, which is off until asked for.
test('between draws the ties among everyone added, whoever came first', async ({ page }) => {
  await open(page, '/between?slugs=asma-bint-al-numan-al-kindiyyah,aisha-bint-abi-bakr,asma-bint-abi-bakr');
  await expect(page.getByRole('link', { name: named('أسماء بنت أبي بكر') })).toBeVisible();
  await expect(page.getByText('من غير قرابة معروفة بالباقين بعد')).toBeVisible();
  await expect(page.getByRole('link', { name: named('أسماء بنت النعمان') })).toBeVisible();

  await open(page, '/between?slugs=abu-bakr-as-siddiq,saad-ibn-abi-waqqas');
  await expect(page.getByText('لا قرابة معروفة بينهم بعد')).toBeVisible();
  await page.getByRole('button', { name: 'اعرض ما يجمعهم من الصحبة' }).click();
  await expect(page.getByText(/^لا (قرابة|صلة) معروفة/)).toHaveCount(0);
  await expect(page.getByRole('link', { name: /^رسول الله ﷺ/ }).first()).toBeVisible();
});

// Each name chosen is two buttons, one that opens the person and one that takes them off (owner, 2027-01-02). A tap on a tie
// lights its two people; a second tap, or one on the empty drawing, brings everything back (owner, 2026-12-04).
test('between opens a person by the name, and lights the tie tapped', async ({ page }) => {
  await open(page, '/between?slugs=abu-bakr-as-siddiq,aisha-bint-abi-bakr,asma-bint-abi-bakr,az-zubayr-ibn-al-awwam,abdullah-ibn-az-zubayr');
  await expect(page.getByRole('button', { name: 'إزالة رسول الله ﷺ' })).toHaveCount(0);
  await page.getByRole('link', { name: named('أسماء بنت أبي بكر') }).click();
  await expect(page).toHaveURL(/\/person\?slug=asma-bint-abi-bakr/);
  await page.goBack();
  await expect(page.getByRole('button', { name: named('إزالة أسماء بنت أبي بكر') })).toBeVisible();
  const sisters = page.getByRole('button', { name: /أخت/ }).first();
  await sisters.click();
  await expect(sisters).toHaveAttribute('aria-pressed', 'true');
  await sisters.click();
  await expect(page.getByRole('button', { name: 'أظهر الصلات كلها' })).toHaveCount(0);
  await sisters.click();
  const ground = page.getByRole('button', { name: 'أظهر الصلات كلها' });
  const empty = await ground.evaluate(node => {
    const box = node.getBoundingClientRect();
    for (let y = 4; y < box.height; y += 12) for (let x = 4; x < box.width; x += 12) if (node.contains(document.elementFromPoint(box.left + x, box.top + y))) return { x, y };
    return null;
  });
  await ground.click({ position: empty! });
  await expect(page.getByRole('button', { name: 'أظهر الصلات كلها' })).toHaveCount(0);
});

// The tie of Abu Bakr and his daughter leaves everyone else dim, but never the Prophet ﷺ.
test('between never dims the name of the Prophet ﷺ', async ({ page }) => {
  await open(page, '/between?slugs=prophet-muhammad,aisha-bint-abi-bakr,hafsa-bint-umar,abu-bakr-as-siddiq,umar-ibn-al-khattab');
  const strength = (name: RegExp | string) => page.getByRole('link', { name, exact: true }).last().evaluate(node => {
    let seen = 1;
    for (let at: Element | null = node; at; at = at.parentElement) seen *= Number(getComputedStyle(at).opacity);
    return seen;
  });
  await page.getByRole('button', { name: /^عائشة بنتُ أبي بكر/ }).click();
  await expect.poll(() => strength(named('عمر بن الخطاب'))).toBeLessThan(0.5);
  expect(await strength('رسول الله ﷺ')).toBe(1);
});

// «الصلات» shows or hides kinds of tie and the tie through one other person, and never adds anyone (owner, 2026-12-04,
// sketch relations-page/filter-sheet-dark.png): with spouses hidden the Prophet ﷺ, there only as Aisha's husband, leaves.
test('between filters the kinds of tie it draws', async ({ page }) => {
  await open(page, '/between?slugs=abu-bakr-as-siddiq,aisha-bint-abi-bakr,asma-bint-abi-bakr,az-zubayr-ibn-al-awwam,abdullah-ibn-az-zubayr');
  const prophet = page.getByRole('link', { name: 'رسول الله ﷺ', exact: true });
  await expect(prophet).toHaveCount(1);
  const married = page.getByRole('button', { name: /زوج/ });
  await expect(married.first()).toBeVisible();
  await page.getByRole('button', { name: 'اختر العلاقات التي تظهر' }).click();
  const sheet = page.getByRole('dialog');
  await sheet.getByRole('button', { name: 'الأزواج' }).click();
  await sheet.getByRole('button', { name: /إغلاق|أغلق/ }).first().click();
  await expect(prophet).toHaveCount(0);
  await expect(page.getByRole('link', { name: named('الزبير بن العوام') })).toBeVisible();
  await expect(married).toHaveCount(0);

  await page.getByRole('button', { name: 'اختر العلاقات التي تظهر' }).click();
  for (const kind of ['الآباء والأبناء', 'الإخوة', 'أبناء العم والخال']) await sheet.getByRole('button', { name: kind }).click();
  await sheet.getByRole('button', { name: /إغلاق|أغلق/ }).first().click();
  await expect(page.getByText(/فيما اخترت من الصلات$/)).toBeVisible();
  await page.getByRole('button', { name: 'اختر العلاقات التي تظهر' }).click();
  await expect(sheet.getByRole('button', { name: 'الإخوة' })).toBeVisible();
});

// A tie between two people on one row once had an 8-pixel line, its word laid over both names (owner, 2026-12-04:
// small graphs must read well). Umar married Ali's daughter, so «خَتَن» joins them side by side.
test('between leaves room for the word of a tie between two people side by side', async ({ page }) => {
  await open(page, '/between?slugs=prophet-muhammad,abu-bakr-as-siddiq,umar-ibn-al-khattab,ali-ibn-abi-talib');
  const box = async (name: string) => (await page.getByRole('link', { name: named(name) }).boundingBox())!;
  const apart = (a: Awaited<ReturnType<typeof box>>, b: typeof a) => a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y;
  await expect.poll(async () => {
    const [umar, ali] = [await box('عمر بن الخطاب'), await box('علي بن أبي طالب')];
    const words = await Promise.all((await page.getByText('خَتَن', { exact: true }).all()).map(word => word.boundingBox()));
    return words.length > 0 && words.every(at => at && apart(at, umar) && apart(at, ali));
  }).toBe(true);
});

test('between two people shows the chain that joins them, with its pages', async ({ page }) => {
  await open(page, '/between?slugs=az-zubayr-ibn-al-awwam,hamzah-ibn-abd-al-muttalib');
  // The drawing first, in the page's card (owner, 2026-11-20); the sentence that says it on «النص».
  await expect(page.getByRole('link', { name: named('حمزة بن عبد المطلب') })).toBeVisible();
  await page.getByRole('button', { name: 'النص', exact: true }).click();
  // Named from the child, as every father or mother and child in the drawing is (owner, 2026-12-05).
  await expect(page.getByText(loose(new RegExp(drawn('الزبير بن العوام ابنُ صفية'))))).toBeVisible();
  await page.getByRole('button', { name: 'الرسم', exact: true }).click();
  await page.getByRole('button', { name: 'أضف' }).click();
  await page.getByRole('dialog').getByRole('textbox', { name: 'ابحث في التراجم' }).fill('العباس');
  await page.getByRole('dialog').getByRole('button', { name: loose(/^العباس/) }).first().click();
  await expect(page.getByRole('link', { name: loose(/^العباس بن /) })).toBeVisible();
});

// The person page draws what we have of him (owner, 2026-11-19): «نسبه» as the book's text (2026-11-23), «حياته» on the timeline
// (sketch timeline-events/sketch-dark.png, screens 1 and 4), «صلاته» as the ring.
test('the person page gives his nasab, draws his life and his ties', async ({ page }) => {
  await open(page, '/person?slug=az-zubayr-ibn-al-awwam');
  // His full name as the book gives it, with no drawing of it (owner, 2026-11-23).
  await expect(page.getByText(drawn('الزُّبَيْرُ بنُ العَوَّامِ'), { exact: false }).first()).toBeVisible();
  // «نسبه» is a door like the others, not a button under the card, and opens beside the Prophet ﷺ where the two lines meet
  // (owner, 2026-12-31). «أضف» there brings others to compare (owner, 2026-12-06: «قارن» said nothing).
  await expect(page.getByRole('button', { name: /^شجرة نسب/ })).toHaveCount(0);
  await page.getByRole('link', { name: doorTo('نسبه') }).click();
  await expect(page).toHaveURL(url => url.searchParams.get('slug') === 'prophet-muhammad,az-zubayr-ibn-al-awwam');
  await page.getByRole('button', { name: 'أضف' }).click();
  // The list comes first and the keyboard only when the field is tapped (owner, 2026-12-05).
  await expect(page.getByRole('dialog').getByRole('button', { name: loose(/أبو بكر/) }).first()).toBeVisible();
  await expect(page.getByPlaceholder('ابحث باسم أو كنية أو لقب')).not.toBeFocused();
  await page.goBack();
  // The top bar holds only «رجوع» (owner, 2026-12-06); the tree opens from its door alone, not again from the ties row
  // (owner, 2026-12-18).
  await expect(page.getByRole('button', { name: 'شجرة النسب' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'النسب', exact: true })).toHaveCount(0);
  // His ties round him: his mother opens her own page.
  await page.getByRole('link', { name: doorTo('صلاته') }).click();
  await expect(page.getByRole('link', { name: loose(/^أمه: صفية/) })).toBeVisible();
  await page.goBack();
  await page.getByRole('link', { name: doorTo('حياته') }).click();
  // His life on the year ruler, one year at a time (owner, 2026-12-04, #1393): year 36 holds the battle of the Camel and not
  // Badr; year 2 holds Badr, which opens its page.
  await page.getByRole('button', { name: 'السنة ٣٦', exact: true }).click();
  await expect(page.getByRole('link', { name: /معركة الجمل/ })).toBeVisible();
  await expect(page.getByRole('link', { name: 'غزوة بدر' })).toHaveCount(0);
  await page.getByRole('button', { name: 'السنة ٢', exact: true }).click();
  await expect(page.getByRole('link', { name: /معركة الجمل/ })).toHaveCount(0);
  await page.getByRole('link', { name: 'غزوة بدر' }).click();
  await expect(page).toHaveURL(/\/battle\?slug=badr/);
  // A line of one or two names has nothing to draw, so it gets no door.
  await open(page, '/person?slug=bilal-ibn-rabah');
  await expect(page.getByRole('link', { name: doorTo('صلاته') })).toBeVisible();
  await expect(page.getByRole('link', { name: doorTo('نسبه') })).toHaveCount(0);
});

test('a timeline event shows the account dating the event separately from the person’s death', async ({ page }) => {
  await open(page, '/person-part?slug=abu-ubaydah-ibn-al-jarrah&part=life');
  await page.getByRole('button', { name: 'السنة ١٨', exact: true }).click();
  await page.getByRole('button', { name: 'طاعون عمواس', exact: true }).click();
  await expect(page.getByText(/وقال الليث بن سعد.*طاعون عمواس سنة ثماني عشرة/)).toBeVisible();
  await expect(page.getByText('تُفهم السنة من سياق الرواية.')).toHaveCount(0);
});

test('his life beside another\'s shows what they shared once, and folds the rest of a year under the one it belongs to', async ({ page }) => {
  await open(page, '/life?slugs=az-zubayr-ibn-al-awwam,abu-bakr-as-siddiq');
  // One year at a time, on the ruler (owner, 2026-12-31).
  await page.getByRole('button', { name: 'السنة ٢', exact: true }).click();
  await expect(page.getByRole('link', { name: 'غزوة بدر' })).toHaveCount(1);
  await page.getByRole('button', { name: 'السنة ٣٦', exact: true }).click();
  await expect(page.getByRole('link', { name: 'غزوة بدر' })).toHaveCount(0);
  const camel = page.getByRole('link', { name: 'معركة الجمل' });
  await expect(camel).toHaveCount(0);
  await page.getByRole('button', { name: loose(/^من حياة الزبير/), expanded: false }).click();
  await expect(camel).toBeVisible();
  await page.getByRole('button', { name: 'السنة ٢', exact: true }).click();
  await page.getByRole('link', { name: 'غزوة بدر' }).click();
  await expect(page).toHaveURL(/\/battle\?slug=badr$/);
});

// Owner's phone, 2026-12-24: beside a card with rows, a card without them ran down over the next year. iOS stretches a card that
// grows to the height of the whole wrapping row, which the browser doesn't, so this reads the style and not the height.
test('a card with no rows on the shared lives page keeps its own height', async ({ page }) => {
  await open(page, '/life');
  const lone = page.getByRole('link', { name: 'أبو بكر يدفع عقبة عن النبي ﷺ' });
  await expect(lone).toBeVisible();
  await expect(lone).toHaveCSS('flex-grow', '0');
});

test('the last person can be taken off the lives page too, and it then asks for one', async ({ page }) => {
  await open(page, '/life');
  await page.getByRole('button', { name: /^إزالة أَبُو بَكْرٍ/ }).click();
  await expect(page.getByRole('button', { name: 'قبل الهجرة', exact: true })).toBeVisible();
  await page.getByRole('button', { name: /^إزالة رسول الله/ }).click();
  await expect(page.getByText('أضف علمًا لترى حياته.')).toBeVisible();
});

test('a disputed event beside another life says so, though it is the only one of its year', async ({ page }) => {
  await open(page, '/life?slugs=aban-ibn-said,abu-masud-al-badri');
  await page.getByRole('button', { name: 'السنة ٢', exact: true }).click();
  await expect(page.getByRole('link', { name: /غزوة بدر \(على خلاف\)/ })).toBeVisible();
});

// A long life stays short on its page (owner, 2026-11-23: the Prophet's ﷺ is long): the year ruler shows one year at a
// time (owner, 2026-12-04, #1393), so Tabuk waits for its year.
test('a long life on its page shows one year at a time, and its year on the ruler shows the rest', async ({ page }) => {
  await open(page, '/person-part?slug=prophet-muhammad&part=life');
  await expect(page.getByRole('link', { name: 'غزوة تبوك', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'السنة ٩', exact: true }).click();
  await expect(page.getByRole('link', { name: 'غزوة تبوك', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'السنة ٢', exact: true }).click();
  await expect(page.getByRole('link', { name: 'غزوة تبوك', exact: true })).toHaveCount(0);
});

// «مناقبه» and «صفته» (owner, 2026-11-23 and 2026-12-05, sketch person-sections/sifa-c-dark.png ج٢): the Prophet's ﷺ words
// first, in al-Bukhari's or Muslim's wording with a button that opens the hadith (owner, 2026-12-12); his looks as the book's words with the words that bring them in,
// and under them his trait words, each opening its sentence in Mukhtar al-Sihah in the card itself (2026-12-05: no sheet).
test('his virtues put the Prophet\'s ﷺ words first in the Sahih\'s wording, his looks as the book\'s words', async ({ page }) => {
  await open(page, '/virtues?slug=abu-bakr-as-siddiq');
  const saying = page.getByText(loose(/ولو كنت متخذا خليلا/)).first();
  await saying.scrollIntoViewIfNeeded();
  await expect(saying).toBeVisible();
  await expect(page.getByRole('tab', { name: 'مسلم ٢٣٨٢' })).toBeVisible();
  await expect(page.getByText(loose(/ويأبى الله والمؤمنون إلا أبا بكر/)).first()).toBeVisible();
  await open(page, '/person-part?slug=abu-bakr-as-siddiq&part=looks');
  await expect(page.getByText(/^وعن الزهري، قال: كان أبو بكر/)).toBeVisible();
  await expect(page.getByText(loose(/^وقيل: كان أبيض نحيفا/))).toBeVisible();
  const chip = page.getByLabel('معنى «خفيف العارضين» في مختار الصحاح', { exact: true });
  const entry = page.getByRole('button', { name: 'افتح المادة كاملة في مختار الصحاح' });
  await chip.click();
  await expect(entry).toBeVisible();
  await chip.click();
  await expect(entry).toHaveCount(0);
  await chip.click();
  await entry.click();
  await expect(page).toHaveURL(/\/lexicon-entry\?at=/);
});

// Owner, 2026-12-31: the titles under his name are the overview, and one opens the page of his titles at that title; the
// door «ألقابه» opens the same page. The words that name him are marked, his own titles come before those he shares, the
// source line opens the book, and the seal of a title he shares opens its people.
test('a title on the person page opens his titles, each with its words and its book', async ({ page }) => {
  await open(page, '/person?slug=abu-ubaydah-ibn-al-jarrah');
  await page.getByRole('button', { name: 'العشرة المبشرون بالجنة، نصه في الكتاب' }).click();
  await expect(page).toHaveURL(url => url.pathname === '/person-titles' && url.searchParams.get('at') === 'title:the-ten-promised-paradise');
  await expect(page.getByRole('heading', { name: 'العشرة المبشرون بالجنة' })).toBeInViewport();
  await page.goBack();
  await page.getByRole('link', { name: doorTo('ألقابه') }).click();
  for (const title of ['أمين الأمة', 'السابقون', 'العشرة المبشرون بالجنة']) await expect(page.getByRole('heading', { name: title })).toHaveCount(1);
  await expect(page.getByRole('link', { name: /^اقرأ/ })).toHaveCount(2);
  await page.getByRole('link', { name: /^اقرأ «أَمِيْنَ الأُمَّةِ» في سير أعلام النبلاء/ }).click();
  await expect(page).toHaveURL(/\/book\?/);
  await page.goBack();
  await page.getByRole('heading', { name: 'السابقون', exact: true }).click();
  await expect(page).toHaveURL(/\/people\?title=al-sabiqoon/);
});

// Owner, 2026-12-30: his page is his card, then a door for each section, so whoever came for one thing sees it at once.
// Three sections or more make doors; fewer stay open on the page.
test('the person page is his card and a door to each section, and a person with few sections has them open', async ({ page }) => {
  await open(page, '/person?slug=abu-bakr-as-siddiq');
  for (const door of ['حياته', 'مناقبه', 'صفته', 'أماكنه']) await expect(page.getByRole('link', { name: doorTo(door) })).toBeInViewport();
  await expect(page.getByText(/^وعن الزهري، قال: كان أبو بكر/)).toHaveCount(0);
  await page.getByRole('link', { name: doorTo('صفته') }).click();
  await expect(page.getByRole('heading', { name: 'صفة أبي بكر الصديق' })).toBeVisible();
  await expect(page.getByText(/^وعن الزهري، قال: كان أبو بكر/)).toBeVisible();
  await page.goBack();
  await page.getByRole('link', { name: doorTo('مناقبه') }).click();
  await expect(page).toHaveURL(/\/virtues\?slug=abu-bakr-as-siddiq$/);
  await expect(page.getByRole('heading', { name: 'مناقب أبي بكر الصديق' })).toBeVisible();

  await open(page, '/person?slug=al-harith-ibn-nawfal');
  await expect(page.getByRole('button', { name: 'افتح صلاته' })).toBeVisible();
});

// «قصصه» joined «حياته» (owner, 2026-12-18): a story he only speaks in still sits in its year, and «افتح حياته» opens his life
// with «أضف», never the people list or the keyboard by itself.
test('his life holds his stories in their years and opens his own life page', async ({ page }) => {
  await open(page, '/person?slug=abu-bakr-as-siddiq');
  await page.getByRole('link', { name: doorTo('حياته') }).click();
  await page.getByRole('button', { name: 'السنة ٦', exact: true }).click();
  await expect(page.getByRole('link', { name: /صلح الحديبية/ })).toBeVisible();
  await page.getByRole('button', { name: 'افتح حياته' }).click();
  await expect(page).toHaveURL(/\/life\?slugs=abu-bakr-as-siddiq$/);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  // It opens beside the one who shares most of his dated events (owner, 2026-12-18): for Abu Bakr, the Prophet ﷺ.
  await expect(page.getByRole('button', { name: 'إزالة رسول الله ﷺ' })).toBeVisible();
  // He ﷺ comes first, whoever was picked first.
  await expect(page.getByRole('button', { name: /^إزالة/ }).first()).toHaveAccessibleName('إزالة رسول الله ﷺ');
  await page.getByRole('button', { name: 'إزالة رسول الله ﷺ' }).click();
  await expect(page.getByRole('button', { name: 'أضف' })).toBeVisible();
  // Alone he keeps the same cards on the same ruler, undated stories last (owner, 2026-12-31).
  await page.getByRole('button', { name: 'لم يذكر المصدر سنتها', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'لم يذكر المصدر سنتها' })).toBeVisible();
});

// Two columns, a label over each value (owner, 2026-12-25; sketch app-card-design/person-facts-a-dark.png).
test('a person\'s short facts share a row, and a fact too long for half the row stands alone in it', async ({ page }) => {
  await open(page, '/person?slug=umar-ibn-al-khattab');
  const box = async (words: string | RegExp) => (await shown(page.getByText(words, { exact: true })).first().boundingBox())!;
  const top = async (label: string) => Math.round((await box(label)).y);
  const right = async (words: string | RegExp) => { const { x, width } = await box(words); return Math.round(x + width); };
  expect(await top('أسلم وعمره')).toBe(await top('كنيته'));
  expect(await top('عمره عند وفاته')).toBeGreaterThan(await top('وفاته'));
  expect(await right('كنيته')).toBe(await right(/^عمر بن الخطاب بن نفيل/));
});

// The page's new head and sections (owner, 2026-11-23; sketch tarajim-feed-card/sketch/person-dark.png): his age at Islam with
// each reading's sayer in the head card, the battles of his life on the atlas's map, each opening its page, and the ayah
// revealed about him in the mushaf's text, its name opening the ayah's page.
test('the person page heads with his facts, maps his battles and gives the ayah revealed about him', async ({ page }) => {
  await open(page, '/person?slug=az-zubayr-ibn-al-awwam');
  await expect(page.getByText(named('أسلم وعمره'))).toBeVisible();
  await expect(page.getByText('عند عروة', { exact: true })).toHaveCount(0);
  await expect(page.getByText(/ترجمته في الكتاب/)).toHaveCount(0);
  await page.getByRole('link', { name: doorTo('أماكنه') }).click();
  const yarmuk = page.getByRole('button', { name: 'معركة اليرموك', exact: true }).last();
  await yarmuk.scrollIntoViewIfNeeded();
  await yarmuk.click();
  await expect(page).toHaveURL(/\/battle\?slug=/);
  await page.goBack();
  await page.goBack();
  await page.getByRole('link', { name: /^آيات/ }).click();
  await expect(page).toHaveURL(/\/person-ayat\?slug=az-zubayr-ibn-al-awwam/);
  // The band over the ayah opens the mushaf; the ayah itself opens its page (owner, 2026-12-23).
  await expect(shown(page.getByRole('button', { name: /^اقرأ آلِ عِمْرَانْ ١٧٢/ })).first()).toBeVisible();
  await shown(page.locator('[role="button"]:not([aria-label])').filter({ hasText: '١٧٢' })).first().click();
  await expect(page).toHaveURL(/\/ayah\?key=3%3A172|\/ayah\?key=3:172/);
});

// Owner 2026-12-05 (option ج): the laqab card holds a chip per laqab of the person, and al-Dhahabi's sentence follows the chosen one.
test.describe('with the laqabs picked', () => {
  test.use({ seed: { interests: '["laqab","TARAJIM_LAQAB"]', 'interests-surprise': '0' } });

  test('a laqab card switches its book sentence with its chips', async ({ page }) => {
    const [first, second] = laqabFacts(people as unknown as AppPerson[]).filter((fact, _, all) => all.filter(other => other.person === fact.person).length > 1);
    const bare = (text: string) => text.replace(/[\u064B-\u0652\u0670]/gu, '');
    const opening = (fact: NameFact) => bare(fact.fact.sentences![0].split('،')[0]);
    await open(page, '/');
    await page.getByRole('radio', { name: 'التراجم', exact: true }).click();
    const group = page.getByRole('radiogroup', { name: named(`ألقاب ${first.person.name}`) }).first();
    for (let i = 0; i < 80 && !(await group.count()); i++) await page.mouse.wheel(0, 900);
    await group.scrollIntoViewIfNeeded();
    const card = group.locator('xpath=../..');
    const said = async () => bare((await card.textContent()) ?? '');
    for (const [shown, hidden] of [[first, second], [second, first]]) {
      await group.getByRole('radio', { name: shown.name, exact: true }).click();
      await expect(group.getByRole('radio', { name: shown.name, exact: true })).toBeChecked();
      await expect.poll(said).toContain(opening(shown));
      expect(await said()).not.toContain(opening(hidden));
    }
  });
});

// Owner, 2026-12-12: what a page saves «مدونتي» draws as its own card; a person's head card saves the person.
test('a person saved from the head of his page comes up in «مدونتي» under «تراجم»', async ({ page }) => {
  await open(page, '/person?slug=az-zubayr-ibn-al-awwam');
  await page.getByRole('button', { name: 'احفظ البطاقة' }).first().click();
  await open(page, '/library');
  await expect(page.getByText(/^ترجمة، محفوظة /)).toBeVisible();
  await expect(page.getByRole('button', { name: /^افتح ترجمة الزبير/ })).toBeVisible();
});

// A person's tarjama is read in the book reader, page by printed page, not on a long page of its own (owner, 2026-12-18).
test.describe('with al-Dhahabi\'s Siyar on the phone', () => {
  test.use({ seed: { 'books-saved': ['siyar'] } });

  test('the door «ترجمته» opens the Siyar in the reader at his first page, and its contents list the book\'s own headings', async ({ page }) => {
    await page.route(bookUrl('siyar'), route => route.fulfill({ path: 'data/books/siyar.json' }));
    await open(page, '/person?slug=abu-bakr-as-siddiq');
    await page.getByRole('link', { name: doorTo('ترجمته') }).click();
    await expect(page).toHaveURL(/\/book/);
    // The editor's bracketed heading names the contents row; the page holds al-Dhahabi's words only.
    await expect(page.getByText(/\[- أبو بكر الصديق/)).toHaveCount(0);
    await expect(page.getByText('الخلفاء، ص ٧', { exact: true }).first()).toBeVisible();
    await page.getByRole('button', { name: 'فهرس الكتاب ومحفوظاته' }).click();
    await page.getByRole('link', { name: /^سيرة عمر الفاروق رضي الله عنه، الخلفاء، ص / }).click();
    await expect(page.getByText('الخلفاء، ص ٧١', { exact: true }).first()).toBeVisible();
  });

  // Hamzah's tarjama starts low on its printed page: the reader scrolls down to it, not to the page's top.
  test('the door «ترجمته» scrolls the page down to where his tarjama starts', async ({ page }) => {
    await page.route(bookUrl('siyar'), route => route.fulfill({ path: 'data/books/siyar.json' }));
    await open(page, '/person?slug=hamzah-ibn-abd-al-muttalib');
    await page.getByRole('link', { name: doorTo('ترجمته') }).click();
    await expect(page).toHaveURL(/\/book/);
    await expect(shown(page.getByText(loose(/^حمزة بن عبد المطلب بن هاشم بن عبد مناف القرشي$/)))).toBeInViewport();
  });
});

// «آيات فيه» (owner, 2026-12-18): the reports wait on the page its door opens, where each ayah is its own card with its
// reports under a line. An ayah two reports name shows once.
test('the ayat door opens a page that gives each ayah once with its reports', async ({ page }) => {
  await open(page, '/person?slug=saad-ibn-abi-waqqas');
  await expect(page.getByText(loose(/قاتل أمه/))).toHaveCount(0);
  await page.getByRole('link', { name: /^آيات/ }).click();
  await expect(page).toHaveURL(/\/person-ayat\?slug=saad-ibn-abi-waqqas/);
  await expect(page.getByText(loose(/قاتل أمه/)).first()).toBeAttached();
  await expect(page.getByRole('button', { name: loose(/^اقرأ الأنعام/) })).toHaveCount(1);
});

// Owner, 2026-12-22: the long list comes in steps as the reader scrolls, not all at once.
test('all the people come in steps while scrolling, to the last of them', async ({ page }) => {
  await open(page, '/people');
  const rows = shown(page.getByRole('link'));
  await expect(rows.first()).toBeVisible();
  const first = await rows.count();
  expect(first).toBeLessThan(people.length);
  await page.mouse.move(220, 600);
  await expect.poll(async () => { await page.mouse.wheel(0, 4000); return rows.count(); }, { timeout: 25_000 }).toBeGreaterThanOrEqual(people.length);
});

// Owner, 2026-12-22 («Check this pattern»): the words of a card open what the button under them opens, not only the button.
test('the words of a person\'s card open what the button under them opens: a Sahih hadith its page, a virtue his virtues, an ayah its page', async ({ page }) => {
  const words = (hint: string) => shown(page.locator('[role="button"]:not([aria-label])').filter({ hasText: drawn(hint) })).first();
  const all = people as unknown as AppPerson[];
  const virtue = all.find(each => each.slug === 'abu-bakr-as-siddiq')!.virtues.find(fact => fact.sahih)!.sahih![0];
// He has two sections only, so his virtues are open on his page.
  const praised = all.find(each => each.slug === 'al-nabighah-al-jadi')!;
  await open(page, '/virtues?slug=abu-bakr-as-siddiq');
  await words(virtue.words.slice(-25)).click();
  await expect(page).toHaveURL(new RegExp(`/hadith-sahih\\?(?=.*book=${virtue.book})(?=.*n=${virtue.n}(&|$))`));
  await open(page, `/person?slug=${praised.slug}`);
  await words(praised.virtues[0].text.slice(-25)).click();
  await expect(page).toHaveURL(new RegExp(`/virtues\\?slug=${praised.slug}$`));
  await open(page, '/person-ayat?slug=saad-ibn-abi-waqqas&at=8%3A1');
  await words('ٱلۡأَنفَالِ').click();
  await expect(page).toHaveURL(/\/ayah\?key=8(%3A|:)1/);
});

test('his virtues page gives each report a card, and one hadith in both Sahihs one card with a tab for each', async ({ page }) => {
  await open(page, '/virtues?slug=abu-bakr-as-siddiq');
  const wordings = page.getByRole('tablist', { name: 'رواية الحديث' });
  await expect(wordings).toHaveCount(1);
  const muslims = page.getByText(loose(/لا تبقين في المسجد خوخة إلا خوخة أبي بكر/));
  await expect(muslims).toHaveCount(0);
  await wordings.getByRole('tab', { name: 'مسلم ٢٣٨٢' }).click();
  await expect(muslims).toBeVisible();
  await page.getByRole('link', { name: 'افتح صحيح البخاري (٧٣٦٠)' }).click();
  await expect(page).toHaveURL(/\/hadith-sahih\?book=bukhari&n=7360$/);
});

// The relations drawing as a video (owner, 2026-12-23): people come in as they were added, the Prophet ﷺ first, unless the
// reader drags them into another order; every name stays inside the band the platforms leave clear.
type TiesFilmed = { safe: { left: number; right: number; top: number; bottom: number; beside: { top: number; left: number; right: number } }; source: string; steps: { name: string; left: number; right: number; top: number; bottom: number }[][]; words: { left: number; right: number; top: number; bottom: number }[][][]; scales: number[] };
async function tiesFilmed(page: Page): Promise<TiesFilmed> {
  // Found by its title: making the picture that opens the share sheet draws in a passing frame of its own.
  const recorder = page.frameLocator('iframe[title="video"]').locator('html');
  await expect.poll(() => recorder.evaluate(() => typeof (window as unknown as { filmed?: unknown }).filmed), { timeout: 20_000 }).toBe('object');
  return recorder.evaluate(() => (window as unknown as { filmed: TiesFilmed }).filmed);
}
const joining = ({ steps }: TiesFilmed) => steps.map((step, i) => step.map(box => box.name).filter(name => !steps[i - 1]?.some(box => box.name === name)).join());

test('the ties between several people share as a video, in the order they were added or the one asked', async ({ page }) => {
  await open(page, '/ties?slugs=aisha-bint-abi-bakr,prophet-muhammad,abu-bakr-as-siddiq');
  await page.getByRole('button', { name: 'شارك الصلة' }).click();
  await page.getByRole('button', { name: 'شارك كفيديو' }).click();
  await expect(page.getByRole('progressbar', { name: 'صنع الفيديو' })).toBeVisible({ timeout: 15_000 });
  const added = await tiesFilmed(page);
  expect(joining(added)).toEqual([expect.stringMatching(/^رسول الله ﷺ$/), expect.stringMatching(loose(/^عائشة/)), expect.stringMatching(loose(/^أبو بكر/))]);
  expect(added.source).not.toBe('');
  for (const box of added.steps.flat()) {
    expect(box.left).toBeGreaterThanOrEqual(added.safe.left);
    expect(box.right).toBeLessThanOrEqual(added.safe.right);
    expect(box.top).toBeGreaterThanOrEqual(added.safe.top);
    expect(box.bottom).toBeLessThanOrEqual(added.safe.bottom);
  }

  await page.getByRole('button', { name: 'رتّب ظهور الأشخاص' }).click();
  const rows = page.getByLabel(/^[٠-٩]+، /);
  await expect(rows).toHaveCount(2);
  const [aisha, abuBakr] = [/عائشة/, /أبو بكر/].map(name => page.getByLabel(new RegExp(`^[٠-٩]+، .*${loose(name).source}`)));
  const top = async (row: Locator) => (await row.boundingBox())!.y;
  expect(await top(aisha)).toBeLessThan(await top(abuBakr));
  await drag(page, aisha, await middle(abuBakr));
  await expect(abuBakr).toHaveAccessibleName(/^٢، /);
  await expect(aisha).toHaveAccessibleName(/^٣، /);
  expect(await top(abuBakr)).toBeLessThan(await top(aisha));
  await page.getByRole('button', { name: 'اصنع الفيديو' }).click();
  await expect.poll(async () => joining(await tiesFilmed(page))[1]).toMatch(loose(/^أبو بكر/));
  await expect(page.getByRole('button', { name: 'شارك الفيديو' })).toBeVisible({ timeout: 40_000 });
});

test('a drawing with more people than the video holds offers to hide those it added by itself', async ({ page }) => {
  await open(page, '/ties?slugs=prophet-muhammad,aisha-bint-abi-bakr,abu-bakr-as-siddiq,umar-ibn-al-khattab,fatimah-bint-muhammad,ali-ibn-abi-talib,uthman-ibn-affan,al-hasan-ibn-ali,al-husayn-ibn-ali');
  await page.getByRole('button', { name: 'شارك الصلة' }).click();
  await page.getByRole('button', { name: 'شارك كفيديو' }).click();
  await page.getByRole('button', { name: 'أخفِ من أضافهم الرسم للوصل' }).click();
  expect((await tiesFilmed(page)).steps.at(-1)).toHaveLength(9);
});

// Two lines that crossed near their middles put one word over the other, and a father's line read «أخ» (review of #1820).
test('no word of a tie covers another in the video, where the lines cross', async ({ page }) => {
  await open(page, '/ties?slugs=yazid-ibn-abi-sufyan,muawiyah-ibn-abi-sufyan,umm-habibah,abu-sufyan-ibn-harb');
  await page.getByRole('button', { name: 'شارك الصلة' }).click();
  await page.getByRole('button', { name: 'شارك كفيديو' }).click();
  const { words } = await tiesFilmed(page);
  expect(words.at(-1)!.length).toBeGreaterThan(3);
  for (const ties of words) {
    const covered = ties.flatMap((tie, i) => ties.slice(i + 1).flatMap(other => tie.flatMap(a => other.filter(b => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom))));
    expect(covered).toEqual([]);
  }
});

// The owner's own eight people on the iPhone (2026-12-24): refused at first, they fit at a readable size, clear of the platforms' buttons.
test('eight people share as a video, readable and inside the band', async ({ page }) => {
  await open(page, '/ties?slugs=prophet-muhammad,aisha-bint-abi-bakr,abu-bakr-as-siddiq,umar-ibn-al-khattab,hafsa-bint-umar,uthman-ibn-affan,ruqayyah-bint-muhammad,umm-kulthum-bint-muhammad');
  await page.getByRole('button', { name: 'شارك الصلة' }).click();
  await page.getByRole('button', { name: 'شارك كفيديو' }).click();
  const { steps, safe, scales } = await tiesFilmed(page);
  expect(steps.at(-1)).toHaveLength(8);
  expect(Math.min(...scales) * TIES_SIZES.word).toBeGreaterThanOrEqual(TIES_SIZES.least);
  for (const box of steps.flat()) {
    const row = box.bottom > safe.beside.top ? safe.beside : safe;
    expect(box.left).toBeGreaterThanOrEqual(row.left);
    expect(box.right).toBeLessThanOrEqual(row.right);
    expect(box.top).toBeGreaterThanOrEqual(safe.top);
    expect(box.bottom).toBeLessThanOrEqual(safe.bottom);
  }
});

// Owner, 2026-12-24: a person's places are one map card with a filter on it, not a long list.
test('the map of a person shows the places of the tie you pick, and a place opens its page', async ({ page }) => {
  await open(page, '/person-part?slug=bilal-ibn-rabah&part=places');
  await page.getByRole('radio', { name: 'دُفن في' }).click();
  await expect(page.getByRole('button', { name: 'السراة' })).toHaveCount(0);
  await page.getByRole('button', { name: 'باب كيسان' }).click();
  await expect(page).toHaveURL(/\/place\?name=/);
});

// A pin that stands for a city and a battle beside it is named after the city, so it opens the city.
test('a pin on the map of a person opens the place it is named after', async ({ page }) => {
  await open(page, '/person-part?slug=bilal-ibn-rabah&part=places');
  await page.getByRole('button', { name: /المدينة، |، المدينة/ }).click();
  await expect(page).toHaveURL(url => url.pathname === '/place' && url.searchParams.get('name') === 'المدينة');
});

test('a tap on the map of a person, away from its pins, opens the big map on that person’s places', async ({ page }) => {
  await open(page, '/person-part?slug=abu-bakr-as-siddiq&part=places');
  const map = page.getByRole('button', { name: 'افتح خريطة أماكنه' }).first();
  await map.scrollIntoViewIfNeeded();
  await map.click({ position: { x: 12, y: 150 } });
  await expect(page).toHaveURL(url => url.pathname === '/atlas' && url.searchParams.get('person') === 'abu-bakr-as-siddiq');
  await expect(page.getByRole('radio', { name: 'أماكن أبي بكر الصديق' })).toBeChecked();
  await expect(page.getByPlaceholder('ابحث في الخريطة')).toBeVisible();
  await expect(page.getByRole('button', { name: 'الطبقات' })).toBeVisible();
});

test('the biography map keeps the chain and the author’s verdict beside the disputed place account', async ({ page }) => {
  await open(page, '/person?slug=bilal-ibn-rabah');
  await page.getByRole('link', { name: doorTo('أماكنه') }).click();
  await page.getByRole('button', { name: /^المصدر: سير أعلام النبلاء، السيرة النبوية/ }).first().click();
  const sheet = page.locator('[aria-modal]').last();
  await expect(sheet.getByText(loose(/عن أم الدرداء، عن أبي الدرداء/)).first()).toBeVisible();
  await expect(sheet.getByText(loose(/فنزل بداريا في خولان/)).first()).toBeVisible();
  await expect(sheet.getByText(loose(/إسناده لين، وهو منكر/)).first()).toBeVisible();
});

test('a reported name opens the biography with its speaker and the page that records it', async ({ page }) => {
  await open(page, '/tarajim');
  await page.getByRole('textbox', { name: 'ابحث في التراجم' }).fill('ماهويه');
  await page.getByRole('link', { name: loose(/^سلمان الفارسي/) }).click();
  await expect(page).toHaveURL(/\/person\?slug=salman-al-farisi/);
  await expect(page.getByText(loose(/ماهويه.*أبو نعيم الأصبهاني/)).first()).toBeVisible();
  await page.getByRole('button', { name: 'المصدر: سير أعلام النبلاء ١/٥٥٥', exact: true }).first().click();
  const sheet = page.locator('[aria-modal]').last();
  await expect(sheet.getByText('أبو نعيم الأصبهاني', { exact: true })).toBeVisible();
  await expect(sheet.getByText(loose(/ماهويه/)).first()).toBeVisible();
});
