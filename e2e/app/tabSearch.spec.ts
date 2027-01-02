import type { Locator, Page } from '@playwright/test';
import { holdsTerms } from '../../shared/quran/searchAll';
import { AYAT_SCENES, drawnName } from '../../shared/scenes/drawn';
import { PICKED_SCENES } from '../../shared/scenes/picked';
import { doorTo, expect, loose, open, tab, test } from './fixtures';

// A tab's search sits in the top bar, never in the scrolling page, and the tab has no page title (owner, 2026-11-22:
// Hadith and Tarajim had the box under a big title).
for (const [name, field, typed, found] of [
  ['الحديث', 'ابحث في الصحيحين', 'إنما الأعمال', new RegExp('كتاب الإمارة'.split('').join('[\\u064B-\\u0652]*'))],
  ['التراجم', 'ابحث في التراجم', 'الزبير', loose(/^الزبير بن العوام/)],
  ['القرآن', 'ابحث في علوم القرآن', 'يوسف', /^يُوسُفْ$/],
] as const) {
  test(`the ${name} tab searches from the top bar`, async ({ page }) => {
    await open(page, '/');
    await tab(page, name).click();
    const search = page.getByRole('textbox', { name: field }).filter({ visible: true });
    const scrolls = await search.evaluate(input => {
      for (let box = input.parentElement; box; box = box.parentElement) if (/auto|scroll/.test(getComputedStyle(box).overflowY)) return true;
      return false;
    });
    expect(scrolls).toBe(false);
    await expect(page.getByRole('heading', { name, exact: true })).toHaveCount(0);
    await search.fill(typed);
    await expect(page.getByText(found).filter({ visible: true }).first()).toBeVisible();
  });
}

// Owner, 2027-01-01: the scenes page opens on the hand-picked scenes, and a search there looks through every scene, with «الكل» lit meanwhile.
test('the scenes tab opens on the picked scenes, and its search covers every scene', async ({ page }) => {
  const name = drawnName(AYAT_SCENES.find(({ id }) => !PICKED_SCENES.includes(id))!);
  await open(page, '/');
  await tab(page, 'المشاهد').click();
  const search = page.getByRole('textbox', { name: 'ابحث في المشاهد' });
  const on = (name: string) => expect(page.getByRole('tab', { name, exact: true })).toHaveAttribute('aria-selected', 'true');
  await on('مختارات');
  await search.fill(name);
  await expect(page.getByRole('link', { name: `افتح مشهد ${name}` })).toBeVisible();
  await on('الكل');
  await search.fill('');
  await on('مختارات');
  await search.fill(name);
  await page.getByRole('tab', { name: 'الحديث والسير', exact: true }).click();
  await on('الحديث والسير');
  await expect(search).toHaveValue('');
});

// Owner, 2026-12-26: a scene's name sits on its drawing with no words under it, every scene has the same size, and each can be saved and shared
// from its page as from Home.
test('each scene on its tab has its name on the drawing, one size, and its buttons', async ({ page }) => {
  await open(page, '/scenes');
  const search = page.getByRole('textbox', { name: 'ابحث في المشاهد' });
  const heights: number[] = [];
  for (const [typed, role, ownWords] of [['الاترجه', /^افتح مشهد/, false], ['بحر لجي', /^افتح مشهد/, false], ['الرحمن', /^افتح مشهد الرحمن$/, true], ['عثمان بن عفان', /^افتح مشهد عُثْمَانُ/, true], ['شعيب', /^شاهد قصة شعيب/, false]] as const) {
    await search.fill(typed);
    const card = page.getByRole('link', { name: role }).first();
    await expect(card).toBeVisible();
    const drawing = await card.boundingBox();
    if (!ownWords) {
      const title = await page.getByRole('heading').filter({ visible: true }).first().boundingBox();
      expect(title!.y).toBeGreaterThanOrEqual(drawing!.y);
      expect(title!.y + title!.height).toBeLessThan(drawing!.y + drawing!.height * 0.64);
    }
    heights.push(Math.round(drawing!.height));
  }
  expect(new Set(heights).size).toBe(1);
  await expect(page.getByRole('button', { name: /^شارك قصة شعيب/ })).toBeVisible();
  await page.getByRole('button', { name: 'احفظ البطاقة' }).first().click();
  await expect(page.getByRole('button', { name: 'أزلها من المحفوظات' })).toBeVisible();
});

// The Quran tab's search finds its tools by name (owner, 2026-11-23: find a science without opening every page), the
// alif, hamza and ta marbuta forms forgiven, and the tools not named so leave the page.
test('the Quran tab finds a tool by its name', async ({ page }) => {
  await open(page, '/');
  await tab(page, 'القرآن').click();
  await page.getByRole('textbox', { name: 'ابحث في علوم القرآن' }).filter({ visible: true }).fill('بلاغه');
  await expect(page.getByRole('link', { name: 'مصطلحات البلاغة' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'المصحف', exact: true })).toHaveCount(0);
  await page.getByRole('textbox', { name: 'ابحث في علوم القرآن' }).filter({ visible: true }).fill('القسم');
  await expect(page.getByRole('link', { name: doorTo('القَسَم في القرآن') })).toBeVisible();
});

// A page reached from a tab keeps its search in the top bar too (owner, 2026-11-23: «كل التراجم» had it in the page).
test('the list of all tarajim searches from the top bar', async ({ page }) => {
  await open(page, '/people');
  const search = page.getByRole('textbox', { name: 'ابحث في التراجم' }).filter({ visible: true });
  const scrolls = await search.evaluate(input => {
    for (let box = input.parentElement; box; box = box.parentElement) if (/auto|scroll/.test(getComputedStyle(box).overflowY)) return true;
    return false;
  });
  expect(scrolls).toBe(false);
  await search.fill('صفية');
  await expect(page.getByRole('link', { name: loose(/^صفية بنت عبد المطلب/) })).toBeVisible();
});

// The hadith tab's finds come in tabs (owner, 2026-11-24: a common word listed hundreds of bab headings, and the hadith
// found were drawn only after all of them, so none showed); the Forty are searched too. The test build has no Sahih
// downloaded, so the hadith list itself is checked by hand (npm run phone, after «نزّل الكتاب»).
test('the hadith tab lists its finds by kind, the Forty among them', async ({ page }) => {
  await open(page, '/');
  await tab(page, 'الحديث').click();
  await page.getByRole('textbox', { name: 'ابحث في الصحيحين' }).filter({ visible: true }).fill('الأعمال');
  await page.getByRole('tab', { name: /^الأبواب/ }).click();
  await expect(page.getByRole('link', { name: /صحيح (البخاري|مسلم)/ }).first()).toBeVisible();
  await page.getByRole('tab', { name: /^الأربعون/ }).click();
  await page.getByRole('link', { name: /^الحديث الأول.*عمر بن الخطاب/ }).click();
  await expect(page).toHaveURL(/\/hadith-forty\?n=1$/);
});

// Every list page searches from the top bar, its placeholder naming the page (owner, 2026-11-23), and keeps only what
// holds the words typed (owner, 2026-11-24: these pages had no search, and the stories' opened the app's search). The word
// typed is a name the page itself shows, never one written here: /stories went from a list of stories to chapter cards and
// this test failed while search worked (owner, 2026-12-23).
const unmarked = (text: string) => text.replace(/[\u064B-\u0652]/g, '');

/** What is shown of a list's cards, each by its name (its label, or its first line; a surah's stands in its aim's title) and
 * all its words. */
const cardsOf = (list: Locator) => list.filter({ visible: true }).evaluateAll(cards => cards.map(card => {
  const label = card.getAttribute('aria-label') ?? '';
  const words = (card as HTMLElement).innerText ?? '';
  return { name: (label || words.trim().split('\n')[0]).replace(/^مقصود سورة /, '').trim(), words: `${label} ${words}` };
}));

const chapterCards = (page: Page) => page.getByRole('link').filter({ hasText: /قصة واحدة|قصتان|قصص|[٠-٩] قصة/ });

for (const [route, field, list] of [
  ['/hadith-book?book=forty', 'ابحث في الأربعين النووية', page => page.getByRole('link')],
  ['/books', 'ابحث في المكتبة', page => page.locator('[aria-label]:is([role="link"], [role="img"])')],
  // A surah's aim, one for each: its ayat cards also quote the surah before it, under that surah's name.
  ['/order', 'ابحث في ترتيب السور', page => page.getByRole('heading', { name: /^مقصود سورة / })],
  // A chapter's card, whose name is one of its lines; the stories a search finds are rows with nothing but a story's name.
  ['/stories', 'ابحث في قصص السيرة', page => chapterCards(page)],
] as [string, string, (page: Page) => Locator][]) {
  test(`${route} searches its list from the top bar`, async ({ page }) => {
    await open(page, route);
    const cards = list(page);
    await expect(cards.filter({ visible: true }).first()).toBeVisible();
    const before = await cardsOf(cards);
    // One from the middle, so a page that keeps only its first or last card fails.
    const { name } = before[Math.floor(before.length / 2)];
    const typed = unmarked(name);
    const lacking = (shown: typeof before) => shown.filter(card => !holdsTerms(card.words, typed)).map(card => card.name);
    expect(lacking(before), `cards without «${typed}» before searching`).not.toEqual([]);
    await page.getByRole('textbox', { name: field }).filter({ visible: true }).fill(typed);
    await expect.poll(async () => {
      const shown = await cardsOf(cards);
      return { kept: shown.some(card => card.name === name), lacking: lacking(shown) };
    }, `the cards after searching for «${typed}»`).toEqual({ kept: true, lacking: [] });
  });
}

// The stories page opens on chapters, and its search finds the stories inside them too, and only those that hold the words.
test('/stories finds a story by its name, and none for words no story holds', async ({ page }) => {
  await open(page, '/stories');
  await chapterCards(page).filter({ visible: true, hasText: 'قصص' }).first().click();
  await expect(page).toHaveURL(/\/story-chapter\?name=/);
  // A story's row there: its number, then its name.
  const [, story] = (await page.getByRole('link').filter({ visible: true }).first().innerText()).split('\n').filter(line => line.trim());
  await open(page, '/stories');
  const row = page.getByRole('link', { name: story, exact: true }).filter({ visible: true });
  await expect(chapterCards(page).filter({ visible: true }).first()).toBeVisible();
  await expect(row).toHaveCount(0);
  const search = page.getByRole('textbox', { name: 'ابحث في قصص السيرة' }).filter({ visible: true });
  await search.fill(story);
  await expect(row).toBeVisible();
  await search.fill('ظظظظظ');
  await expect(page.getByText('لا قصة ولا باب فيه هذه الكلمات').filter({ visible: true })).toBeVisible();
  await expect(page.getByRole('link').filter({ visible: true })).toHaveCount(0);
});

test('the scenes page lists the prophets\' stories, and a story opens in full screen', async ({ page }) => {
  await page.goto('/scenes');
  await page.getByRole('tab', { name: 'الأنبياء', exact: true }).click();
  await expect(page.getByRole('link', { name: /^شاهد قصة / }).first()).toHaveAccessibleName('شاهد قصة آدم عليه السلام');
  await page.getByRole('textbox', { name: 'ابحث في المشاهد' }).fill('يونس');
  await page.getByRole('link', { name: 'شاهد قصة يونس عليه السلام' }).click();
  await expect(page).toHaveURL(/scene\?prophet=yunus/);
});

// Owner 2027-01-02: the line under a section's card also stands at the head of the page it opens.
const CARD_TO_PAGE = [
  ['/quran', 'القَسَم في القرآن', /\/oaths/, 'ما أقسم الله به، وما أقسم عليه'],
  ['/hadith', 'صحيح البخاري', /bukhari/, 'أحاديث صحيحة جمعها البخاري'],
  ['/tarajim', 'الغزوات والمعارك', /\/battles/, 'أحداثها سنة بعد سنة'],
] as const;
for (const [hub, name, url, line] of CARD_TO_PAGE) test(`«${name}» keeps its card's line on its page`, async ({ page }) => {
  await open(page, hub);
  const card = page.getByRole('link', { name: doorTo(name) });
  await expect(card).toContainText(line);
  await card.click();
  await expect(page).toHaveURL(url);
  await expect(page.getByText(line, { exact: true }).filter({ visible: true }).first()).toBeVisible();
});
