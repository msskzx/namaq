import type { Locator, Page } from '@playwright/test';
import { expect, innerHeight, open, shown, stored, tab, test } from './fixtures';
import { CARD_CAP_SHARE } from '../../shared/homeFeed';
import { stories, openContent } from '../phoneContent';
import { CHAPTER_BATTLE } from '../../shared/stories/chapterBattles';
import { allPage, storyOrder, storyPages } from '../../shared/stories/pages';
import { drawnReport, rangeName, reportHadith } from '../../shared/stories/story';

test.beforeAll(async () => { await openContent(); });

const way = (page: Page, name: 'شاهد' | 'حوار' | 'النص') => page.getByRole('button', { name, exact: true }).filter({ visible: true }).first();
const dimad = () => stories.find(story => story.slug === 'islam-of-dimad')!;

test('a page turn keeps the words of a speech bubble and the plain report together', async ({ page }) => {
  await open(page, '/story?slug=islam-of-abu-dharr');
  for (const other of ['النص', 'حوار'] as const) {
    const words = page.getByText(/ممن\s+أنت؟/).first();
    await expect(words).toBeAttached();
    expect(await words.textContent()).toContain('ممن أنت؟');
    await way(page, other).click();
  }
});

test('the tarajim tab lists the sira stories, and one opens whole with its ayat and its other reports', async ({ page }) => {
  // Any story printed as text, told by more than one report, whose first ayat a second narration also tells of; the words looked for are read from the story itself.
  const story = stories.find(({ reports, ayat }) => reports.length > 1 && !!ayat[0]?.others?.length && !drawnReport(reports[0]))!;
  const [report, ...others] = story.reports;
  const [recited] = story.ayat;
  const opening = (text: string) => text.trim().split(/\s+/).slice(0, 4).join(' ');
  await open(page, '/');
  await tab(page, 'التراجم').click();
  await page.getByRole('link', { name: 'قصص السيرة' }).click();
  await expect(page.getByRole('textbox', { name: 'ابحث في قصص السيرة' }).filter({ visible: true })).toBeVisible();
  // The page opens on «الكل», a card for each of al-Bukhari's chapters; a card opens its chapter's stories (owner, 2026-12-23).
  await page.getByRole('link', { name: story.chapter }).first().click();
  await expect(page).toHaveURL(/\/story-chapter\?name=/);
  await page.getByRole('link', { name: story.name }).filter({ visible: true }).first().click();
  await expect(page).toHaveURL(new RegExp(`/story\\?slug=${story.slug}$`));
  await expect(page.getByRole('heading', { name: story.name })).toBeVisible();
  // The home tab stays drawn under this page, hidden from VoiceOver, and its feed shows reports from the stories and battles
  // on some days, so the report checks read only the shown page.
  for (const moment of report.moments) await expect(shown(page.getByText(opening(moment.text), { exact: false })).first()).toBeVisible();
  // The ayat he recited show at first, and fold.
  const ayat = page.getByRole('button', { name: `${recited.label}: ${rangeName(recited.from, recited.to)}` });
  await expect(ayat).toHaveAttribute('aria-expanded', 'true');
  for (const other of recited.others!) await expect(shown(page.getByText(opening(other.text), { exact: false })).first()).toBeVisible();
  // The other reports show open under their heading, drawn outside the book's text (owner, 2026-12-12).
  await expect(page.getByRole('heading', { name: others.length === 1 ? 'رواية أخرى في الكتاب' : 'روايات أخرى في الكتاب' })).toBeVisible();
  for (const other of others) await expect(shown(page.getByText(opening(other.moments[0].text), { exact: false })).first()).toBeVisible();
});

// Owner, 2026-12-30: each other report is saved and shared by itself. One in a Sahih is that hadith; one with no page of its own keeps its story.
test('an other report of a story is saved by itself and comes back in «مدونتي»', async ({ page }) => {
  const story = stories.find(({ reports }) => reports.slice(1).some(reportHadith) && reports.slice(1).some(report => !reportHadith(report)))!;
  const own = story.reports.findLastIndex((report, i) => i > 0 && !reportHadith(report));
  const sahih = story.reports.findIndex((report, i) => i > 0 && !!reportHadith(report));
  const opening = (at: number) => story.reports[at].moments[0].text.trim().split(/\s+/).slice(0, 4).join(' ');
  await open(page, `/story?slug=${story.slug}`);
  const save = page.getByRole('button', { name: 'احفظ البطاقة' }).filter({ visible: true });
  // The story's own save comes first, then one for each other report.
  await expect(save).toHaveCount(story.reports.length);
  await expect(page.getByRole('button', { name: `شارك ${story.reports[own].cite}`, exact: true }).last()).toBeVisible();
  const buttons = page.getByRole('button', { name: /^(احفظ البطاقة|أزلها من المحفوظات)$/ }).filter({ visible: true });
  for (const at of [own, sahih]) await buttons.nth(at).click();
  const hadith = reportHadith(story.reports[sahih])!;
  await expect.poll(async () => (await stored<{ id: string }[]>(page, 'bookmarks'))?.map(({ id }) => id).sort())
    .toEqual([`hadith:${hadith.book}:${hadith.n}`, `story:${story.slug}#report-${own}`]);
  await open(page, '/library');
  await expect(page.getByText(opening(own), { exact: false }).filter({ visible: true }).first()).toBeVisible();
  await page.getByRole('button', { name: `افتح ${story.name}`, exact: true }).first().click();
  await expect(page).toHaveURL(new RegExp(`/story\\?slug=${story.slug}$`));
});

// Owner, 2026-11-21: a story whose speakers a book names is drawn as a conversation («الرسم»), each saying in its
// speaker's bubble in his colour, with no name over it (owner, 2026-12-02: colour only, the chips name them); «النص» is the
// source's text as printed. Owner, 2026-12-02: the chain is never cut, so both show it whole, before the story.
test('Dimad\'s story is drawn by speaker under its whole chain, and «النص» shows it as Muslim prints it', async ({ page }) => {
  const report = dimad().reports[0];
  const chain = report.isnad!.slice(0, 30);
  const saying = report.moments.flatMap(moment => moment.turns ?? []).find(turn => turn.speaker?.name === 'ضماد')!.text;
  await open(page, '/story?slug=islam-of-dimad');
  await expect(page.getByText(chain, { exact: false })).toBeVisible();
  await expect(page.getByText(saying, { exact: true })).toBeVisible();
  // No name ring to tap beside a bubble: the chips are the key, and they are not buttons.
  await expect(page.getByRole('button', { name: 'ضماد', exact: true })).toHaveCount(0);
  await way(page, 'النص').click();
  await expect(page.getByText(chain, { exact: false })).toBeVisible();
  await expect(page.getByText(saying, { exact: true })).toHaveCount(0);
});

// Owner, 2026-11-21: a drawn story is shared as several pictures of one size (an Instagram post of several), not one tall
// image; the preview steps through them and the button saves them all.
const filmOn = async (page: Page) => {
  await expect.poll(() => page.frames().length).toBeGreaterThan(1);
  const film = page.frames().at(-1)!;
  await expect.poll(() => film.evaluate(() => (window as unknown as { total?: number }).total ?? 0), { timeout: 20_000 }).toBeGreaterThan(0);
  const now = () => film.evaluate(() => { const live = window as unknown as { pausedAt: number; start: number; total: number }; return Math.min((live.pausedAt || performance.now()) - live.start, live.total); });
  return { film, now };
};

// Owner, 2026-12-26: like reels. The hadith fills the screen, a tap stops it and shows the bar at the bottom, a slide along the
// bar goes back or forward, and holding either side doubles the pace until the finger lifts.
test('«شاهد» plays the hadith full screen: a tap stops it, the bar moves it, a held side doubles its pace', async ({ page }) => {
  await open(page, '/story?slug=islam-of-dimad');
  await way(page, 'شاهد').click();
  await expect(page).toHaveURL(/\/watch\?/);
  const { film, now } = await filmOn(page);
  const pace = () => film.evaluate(() => (window as unknown as { pace: number }).pace);
  const bar = page.getByLabel('صفحات الحديث');
  await expect(bar).toHaveCount(0);
  const { width, height } = page.viewportSize()!;
  for (const x of [width * 0.1, width * 0.9]) {
    await page.mouse.move(x, height / 2);
    await page.mouse.down();
    await expect.poll(pace).toBe(2);
    await page.mouse.up();
    await expect.poll(pace).toBe(1);
  }
  await page.mouse.click(width / 2, height / 2);
  await expect(bar).toBeVisible();
  await expect.poll(() => film.evaluate(() => (window as unknown as { pausedAt: number }).pausedAt)).toBeGreaterThan(0);
  const held = await now();
  expect(await now()).toBe(held);
  const box = (await bar.boundingBox())!;
  const starts = await film.evaluate(() => (window as unknown as { starts: number[] }).starts);
  expect(starts.length).toBeGreaterThan(1);
  await page.mouse.click(box.x + 2, box.y + box.height / 2);
  await expect.poll(now).toBeGreaterThan(starts.at(-1)!);
  await page.mouse.click(box.x + box.width - 2, box.y + box.height / 2);
  await expect.poll(now).toBeLessThan(starts[1]);
  await page.getByRole('button', { name: 'رجوع' }).filter({ visible: true }).last().click();
  await expect(page).toHaveURL(/\/story\?slug=islam-of-dimad/);
});

test.describe('with Reduce Motion on', () => {
  test.use({ reducedMotion: 'reduce' });

  // Review of #1700, 2026-12-21 (Apple HIG, Reduce Motion): the film shows each page whole, not word by word.
  test('the film shows each page of the story at once', async ({ page }) => {
    await open(page, '/story?slug=islam-of-dimad');
    await way(page, 'شاهد').click();
    const { film } = await filmOn(page);
    const times = await film.evaluate(() => (window as unknown as { wordAt: number[][] }).wordAt.map(page => new Set(page).size));
    expect(times.length).toBeGreaterThan(1);
    for (const kinds of times) expect(kinds).toBe(1);
  });
});

test('a drawn story is shared as several pictures', async ({ page }) => {
  await open(page, '/story?slug=islam-of-dimad');
  await page.getByRole('button', { name: `شارك ${dimad().name}` }).click();
  const pictures = page.getByRole('tab', { name: /^الصورة / });
  await expect(pictures.first()).toBeVisible({ timeout: 20_000 });
  expect(await pictures.count()).toBeGreaterThan(1);
  await pictures.nth(1).click();
  await expect(pictures.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('button', { name: 'احفظ الصور في الجهاز' })).toBeEnabled();
});

test('a story swipes to the next one in the list, and the address follows it (owner, 2026-12-04)', async ({ page }) => {
  const order = storyOrder(storyPages(stories));
  const [first, next] = order;
  await open(page, `/story?slug=${first.slug}`);
  await expect(page.getByRole('heading', { name: first.name })).toBeVisible();
  await page.mouse.move(220, 500);
  await page.mouse.wheel(-440, 0);
  await expect(page).toHaveURL(new RegExp(`/story\\?slug=${next.slug}$`));
  await expect(page.getByRole('heading', { name: next.name })).toBeInViewport();
});

// Owner, 2026-12-23: the mark of the open year moves with the finger, not after the page has settled, and the years go away
// as the page is read down and come back on the way up, as the top bar does.
test('the open year\'s mark moves with the swipe, and the years hide on the way down', async ({ page }) => {
  await open(page, '/stories');
  const years = page.getByRole('tablist').filter({ has: page.getByRole('tab', { name: 'بمكة قبل الهجرة' }) });
  const line = async () => (await years.getByTestId('sliding-pill').boundingBox())!.x;
  const from = async (tab: number) => (await years.getByRole('tab').nth(tab).boundingBox())!.x;
  await expect.poll(async () => Math.abs(await line() - await from(0))).toBeLessThan(5);
  const pager = await page.waitForFunction(() => [...document.querySelectorAll('div')].find(div => getComputedStyle(div).scrollSnapType.startsWith('x') && div.clientWidth > 0 && div.scrollWidth > div.clientWidth * 1.5 && !div.closest('[aria-hidden="true"]')) ?? null);
  // The finger holds the page halfway: the first year is still the open one.
  await pager.evaluate(div => { const held = div as HTMLElement; held.style.scrollSnapType = 'none'; held.scrollLeft += held.clientWidth / 2; });
  await expect.poll(async () => Math.abs(await line() - (await from(0) + await from(1)) / 2)).toBeLessThan(5);
  await expect(years.getByRole('tab').nth(0)).toHaveAttribute('aria-selected', 'true');
  await pager.evaluate(div => { const held = div as HTMLElement; held.scrollLeft -= held.clientWidth / 2; });
  await expect.poll(async () => Math.abs(await line() - await from(0))).toBeLessThan(5);

  const read = (by: number) => page.getByText(allPage(stories).chapters[0].name).filter({ visible: true }).first().evaluate((row, step) => {
    let scroller = row.parentElement!;
    while (!(scroller.scrollHeight > scroller.clientHeight + 100 && getComputedStyle(scroller).overflowY === 'auto')) scroller = scroller.parentElement!;
    scroller.scrollTop += step;
  }, by);
  const seen = () => years.evaluate(row => { let shown = 1; for (let at: Element | null = row; at; at = at.parentElement) shown *= Number(getComputedStyle(at).opacity); return shown; });
  await read(600);
  await expect.poll(seen).toBe(0);
  await read(-200);
  await expect.poll(seen).toBe(1);
});

test('a chapter of one story opens the story itself', async ({ page }) => {
  const { name, stories: [only] } = allPage(stories).chapters.find(chapter => chapter.stories.length === 1)!;
  await open(page, '/stories');
  await page.getByRole('link', { name }).filter({ visible: true }).first().click();
  await expect(page).toHaveURL(new RegExp(`/story\\?slug=${only.slug}$`));
});

test('a battle\'s chapter opens the battle\'s page', async ({ page }) => {
  const { name } = allPage(stories).chapters.find(chapter => chapter.name in CHAPTER_BATTLE)!;
  await open(page, `/story-chapter?name=${encodeURIComponent(name)}`);
  await page.getByRole('button', { name: 'صفحة الغزوة' }).click();
  await expect(page).toHaveURL(new RegExp(`/battle\\?slug=${CHAPTER_BATTLE[name]}$`));
});

// Owner, 2026-12-12: «احفظ» sits before «شارك» on every card, and what a page saves «مدونتي» draws as that kind's card.
test('a story saved from its page comes up in «مدونتي»', async ({ page }) => {
  await open(page, '/story?slug=islam-of-dimad');
  await page.getByRole('button', { name: 'احفظ البطاقة' }).first().click();
  await expect(page.getByRole('button', { name: 'أزلها من المحفوظات' }).first()).toBeVisible();
  await open(page, '/library');
  await expect(page.getByText(dimad().name).first()).toBeVisible();
});

// One home per content (owner, 2026-12-18; go 2026-12-20): a story told by a Sahih report stops at the card cap, and «افتح» goes to the report's home, the Sahih hadith page.
test('a story\'s Sahih report is capped and opens the Sahih page', async ({ page }) => {
  const report = dimad().reports[0];
  await open(page, '/story?slug=islam-of-dimad');
  const go = page.getByRole('button', { name: `افتح ${report.cite}`, exact: true }).first();
  await go.scrollIntoViewIfNeeded();
  const card = page.getByTestId('feed-card').first();
  expect(await innerHeight(card)).toBeLessThanOrEqual(Math.round(page.viewportSize()!.height * CARD_CAP_SHARE));
  await go.click();
  await expect(page).toHaveURL(/\/hadith-sahih\?book=muslim&n=/);
});

// Owner, 2026-12-22: «Clicking does not open», on the hadith of «جرير وذو عمرو». A card opens from its words, not only from «افتح».
for (const slug of ['jarir-and-dhu-amr', 'islam-of-dimad']) {
  test(`a tap on the words of the hadith in ${slug} opens its page`, async ({ page }) => {
    const report = stories.find(story => story.slug === slug)!.reports[0];
    const [, book, n] = /sunnah\.com\/(\w+):(\d+)$/.exec(report.url)!;
    await open(page, `/story?slug=${slug}`);
    await page.getByText(report.isnad!.slice(0, 25)).filter({ visible: true }).first().click();
    await expect(page).toHaveURL(new RegExp(`/hadith-sahih\\?(?=.*book=${book})(?=.*n=${n}(&|$))`));
  });
}

const firstPlays = async (page: Page) => {
  const frame = await (await page.locator('iframe').first().elementHandle())?.contentFrame();
  return frame?.evaluate(() => {
    const film = window as unknown as { total?: number; pausedAt: number };
    return Boolean(film.total) && !film.pausedAt;
  });
};

test.describe('a story told by its speakers on Home (owner, 2026-12-25)', () => {
  test.beforeEach(({ page }) => {
    const told = stories.filter(story => story.reports[0]);
    const before = told.find((_, i) => told[i + 1] && drawnReport(told[i + 1].reports[0]))!;
    return page.addInitScript(opened => {
      localStorage.setItem('interest-items', JSON.stringify(['sira']));
      localStorage.setItem('feed-opened', JSON.stringify({ sira: opened }));
    }, before.slug);
  });

  test('plays while its card is in view, stops when it leaves, and «حوار» brings the conversation back in the same place', async ({ page }) => {
    await open(page, '/');
    const talk = page.getByRole('button', { name: 'حوار', exact: true }).first();
    await expect(talk).toBeAttached({ timeout: 20_000 });
    await talk.evaluate(button => button.scrollIntoView({ block: 'end' }));
    await expect.poll(() => firstPlays(page), { timeout: 15_000 }).toBe(true);
    await talk.evaluate(button => button.scrollIntoView({ block: 'start' }));
    await expect.poll(() => firstPlays(page)).toBe(false);
    await talk.evaluate(button => button.scrollIntoView({ block: 'center' }));
    const place = async (button: Locator) => (await button.boundingBox())!.y;
    const before = await place(talk);
    await talk.click();
    const watch = page.getByRole('button', { name: 'شاهد', exact: true }).first();
    await expect(watch).toBeVisible();
    await expect.poll(async () => Math.abs(await place(watch) - before)).toBeLessThan(2);
    await watch.click();
    await page.getByRole('button', { name: 'شاهد على الشاشة كاملة' }).filter({ visible: true }).first().click();
    await expect(page).toHaveURL(/\/watch\?/);
  });

  test.describe('with Reduce Motion on', () => {
    test.use({ reducedMotion: 'reduce' });

    test('opens on the conversation', async ({ page }) => {
      await open(page, '/');
      await expect(page.getByRole('button', { name: 'شاهد', exact: true }).first()).toBeAttached({ timeout: 20_000 });
      await expect(page.locator('iframe')).toHaveCount(0);
    });
  });
});
