import { hadithDirectory } from '../../shared/hadith/directory';
import { bookDirectory } from '../../mobile/src/lib/bookDirectory';
import { termNamed, verseOf } from '../../shared/hadith/bayquniyya';
import type { Page } from '@playwright/test';
import { openContent, stories } from '../phoneContent';
import { speakerLabel } from '../../shared/hadith';
import type { AppStory } from '../../shared/stories/story';
import { expect, innerHeight, named, open, openTool, stored, tab, test } from './fixtures';
import { CARD_CAP_SHARE } from '../../shared/homeFeed';
import { num } from '../../shared/quran/arabicNumber';

test.beforeAll(async () => { await openContent(); });

const CHAIN_START = 30;

const fortyChain = (n: number, number: number) => hadithDirectory().forty.entries.find(entry => entry.n === n)!.records.find(record => record.number === number)!.text.slice(0, CHAIN_START);
const unitChain = (id: string) => hadithDirectory().units.find(unit => unit.id === id)!.reports.find(report => report.fullText)!.fullText!.slice(0, CHAIN_START);

test('the hadith tab lists the Forty, and one opens with its whole printed chain', async ({ page }) => {
  await open(page, '/');
  await tab(page, 'الحديث').click();
  await expect(page.getByRole('textbox', { name: 'ابحث في الصحيحين' }).filter({ visible: true })).toBeVisible();
  // The tab lists the books (the hadith tab redesign); the Forty is one of them.
  await page.getByRole('link', { name: 'الأربعون النووية', exact: true }).click();
  await expect(page.getByRole('link', { name: /^الحديث الأول.*عمر بن الخطاب/ })).toBeVisible();
  await page.getByRole('link', { name: /^الحديث الخامس عشر.*أبو هريرة/ }).click();
  await expect(page).toHaveURL(/\/hadith-forty\?n=15/);
  // One card with a tab for each book al-Nawawi names, «book number» (owner, 2026-12-24); al-Nawawi's own text opens first.
  await expect(page.getByRole('tab', { name: 'النووي' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tab', { name: 'مسلم ٤٧', exact: true })).toBeVisible();
  await page.getByRole('tab', { name: 'البخاري ٦٠١٨', exact: true }).click();
  // Owner, 2026-12-02: the chain is never cut and not drawn in release 1; the printed isnad stands whole before the words,
  // with no «شاهد» button.
  await expect(page.getByRole('button', { name: 'شاهد', exact: true })).toHaveCount(0);
  await expect(page.getByText(fortyChain(15, 6018), { exact: false })).toBeVisible();
  // The hadith button tapped on a hadith goes back to the hadith tab's first page (owner, 2026-12-03, as iOS does).
  await tab(page, 'الحديث').click();
  await expect(page).toHaveURL(/\/hadith$/);
});

// Owner, 2026-12-24: Ibn Rajab's eight (43–50) are in the app as his additions, and a grade names the book it is read in:
// Ibn Rajab quotes al-Tirmidhi's «حسن» on no. 47 where al-Tirmidhi's own book has «حسن صحيح».
test('the eight Ibn Rajab added open from the Forty\'s page, each grade under the book it comes from', async ({ page }) => {
  await open(page, '/');
  await tab(page, 'الحديث').click();
  await page.getByRole('link', { name: 'الأربعون النووية', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'ما زاده ابن رجب على الأربعين' })).toBeAttached();
  const added = hadithDirectory().forty.entries.find(entry => entry.source && new Set(entry.grades?.map(grade => grade.quote)).size > 1)!;
  await page.getByRole('link', { name: new RegExp(`^${added.heading}`) }).click();
  await expect(page).toHaveURL(new RegExp(`/hadith-forty\\?n=${added.n}$`));
  for (const grade of added.grades!) await expect(page.getByText(grade.quote, { exact: true })).toBeVisible();
});

test('a book\'s tab on a Forty page lists his other places, and a book with no text of its own is still named', async ({ page }) => {
  await open(page, '/hadith-forty?n=41');
  await expect(page.getByRole('tablist', { name: 'نص الحديث في كل كتاب' })).toHaveCount(0);
  await expect(page.getByText('كتاب الحجة', { exact: true })).toBeVisible();
  await open(page, '/hadith-forty?n=1');
  await page.getByRole('tab', { name: 'البخاري ١', exact: true }).click();
  await page.getByRole('link', { name: 'البخاري ٥٤', exact: true }).click();
  await expect(page).toHaveURL(/hadith-sahih\?book=bukhari&n=54/);
});

// Each Sahih's shape on its own page (owner, 2026-11-23: sketch hadith-design; off the tab, 2026-12-26): one bar per kitab; a finger slid along it names
// the kitab under it, and lifting it opens that kitab, the first on the right.
test('sliding along al-Bukhari\'s bars names a kitab, and lifting the finger opens it', async ({ page }) => {
  await open(page, '/hadith-book?book=bukhari');
  const strip = page.getByLabel('كتب صحيح البخاري، المس واسحب').filter({ visible: true });
  const box = (await strip.boundingBox())!;
  const y = box.y + box.height - 8;
  await page.mouse.move(box.x + box.width - 2, y);
  await page.mouse.down();
  await expect(page.getByText('بدء الوحي، ١–٧')).toBeVisible();
  for (let x = box.x + box.width - 2; x > box.x + box.width * 0.6; x -= 10) await page.mouse.move(x, y);
  await page.mouse.up();
  await expect(page).toHaveURL(/\/hadith-kitab\?book=bukhari&kitab=\d+/);
  expect(Number(new URL(page.url()).searchParams.get('kitab'))).toBeGreaterThan(1);
});

// A Sahih's page searches its kitabs and bab headings (owner, 2026-11-23): a kitab whose name holds the word alone, and
// under another kitab the headings that hold it.
test('a Sahih\'s page finds kitabs and bab headings by a word', async ({ page }) => {
  await open(page, '/hadith-book?book=bukhari');
  await page.getByRole('textbox', { name: 'ابحث في صحيح البخاري' }).filter({ visible: true }).fill('الحيض');
  await expect(page.getByRole('link', { name: 'كِتَابُ الْحَيْضِ', exact: true })).toBeVisible();
  await expect(page.getByText(/^بَابُ اعْتِزَالِ/)).toBeVisible();
  await expect(page.getByRole('link', { name: 'بدء الوحي', exact: true })).toHaveCount(0);
  // A bab the search found opens its own page (owner 2026-11-24: a bab's name did not open it).
  await page.getByRole('link', { name: /^بَابُ اعْتِزَالِ/ }).first().click();
  await expect(page).toHaveURL(/\/hadith-kitab\?book=bukhari&kitab=\d+&bab=\d+/);
});

// A kitab is the list of its babs, each a link to the bab's own page (owner's choice 2026-11-24, sketch hadith-design/sketch5 «أ»).
test('a kitab lists its babs, and a bab opens on its own page with the next one a tap away', async ({ page }) => {
  await open(page, '/hadith-kitab?book=bukhari&kitab=2');
  const printed = page.getByRole('heading', { name: 'كِتَابُ الْإِيمَانِ' }).filter({ visible: true });
  await expect(printed).toHaveCount(1);
  // The book prints the basmala before the kitab's title.
  const top = async (words: typeof printed) => (await words.boundingBox())!.y;
  expect(await top(page.getByText(bookDirectory().indexes.bukhari.kitabs[1].opening!, { exact: true }).filter({ visible: true }))).toBeLessThan(await top(printed));
  await page.getByRole('link', { name: 'بَابُ أُمُورِ الْإِيمَانِ', exact: true }).click();
  await expect(page).toHaveURL(/bab=2$/);
  await expect(page.getByRole('heading', { name: 'بَابُ أُمُورِ الْإِيمَانِ' }).first()).toBeVisible();
  const next = page.getByRole('button', { name: 'بَابٌ: الْمُسْلِمُ مَنْ سَلِمَ الْمُسْلِمُونَ مِنْ لِسَانِهِ وَيَدِهِ', exact: true }).filter({ visible: true });
  await next.click();
  await expect(page.getByRole('heading', { name: /^بَابٌ: الْمُسْلِمُ مَنْ سَلِمَ/ }).filter({ visible: true })).toBeInViewport();
});

// Owner, 2026-12-30: a bab shows one whole hadith at a time, down for the next one, sideways for the next bab; its buttons
// only after the last hadith, and a line down the side that fills as the bab is read.
test('a bab steps through its hadiths, names its neighbours after the last, and is taken up again where it was left', async ({ page }) => {
  await open(page, '/hadith-kitab?book=bukhari&kitab=78&bab=17');
  const place = (at: number) => page.getByText(`${num(at)} من ٦ في هذا الباب`);
  const after = page.getByRole('button', { name: bookDirectory().indexes.bukhari.kitabs[77].babs[18].title, exact: true });
  const swipeTo = (at: number) => page.waitForFunction(step => {
    const pager = [...document.querySelectorAll('div')].find(div => getComputedStyle(div).scrollSnapType.startsWith('y') && !div.closest('[aria-hidden="true"]') && div.scrollHeight > div.clientHeight * step);
    if (pager) pager.scrollTop = pager.clientHeight * step;
    return Boolean(pager);
  }, at - 1);
  const readShare = () => page.getByTestId('step-line').filter({ visible: true }).evaluate(line => {
    const parts = [...line.children];
    return parts.reduce((sum, part) => sum + part.firstElementChild!.getBoundingClientRect().height / part.getBoundingClientRect().height, 0) / parts.length;
  });
  await expect(place(1)).toBeInViewport();
  await expect(after).toHaveCount(0);
  await expect.poll(readShare).toBeLessThan(0.5);
  await swipeTo(4);
  await expect.poll(readShare).toBeGreaterThan(0.5);
  await expect.poll(async () => (await stored<{ n: number }>(page, 'sahih-last-read'))?.n).toBe(bookDirectory().indexes.bukhari.kitabs[77].babs[17].from + 3);
  await open(page, '/hadith');
  await page.getByRole('button', { name: /^تابع من حيث وقفت/ }).filter({ visible: true }).click();
  await expect(place(4)).toBeInViewport();
  await swipeTo(6);
  await expect(after).toBeInViewport();
});

test('the hadith of Jibril opens its scenes in al-Bukhari and in Muslim', async ({ page }) => {
  await open(page, '/hadith-forty?n=2');
  await page.getByRole('button', { name: 'رواية أبي هريرة في البخاري' }).click();
  await expect(page).toHaveURL(/\/hadith-unit\?unit=bukhari-jibril/);
  // Owner, 2026-12-02: the chain as printed, never drawn in release 1, before the scenes.
  await expect(page.getByLabel(/^الإسناد: /)).toHaveCount(0);
  await expect(page.getByText(unitChain('bukhari-jibril'), { exact: false })).toBeVisible();
  // The scenes are drawn with the speakers' chips.
  await expect(page.getByText('رسول الله ﷺ', { exact: true }).first()).toBeVisible();
  await page.getByRole('button', { name: 'النص', exact: true }).filter({ visible: true }).first().click();
  await expect(page.getByText('رسول الله ﷺ', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'رجوع' }).last().click();
  await expect(page).toHaveURL(/\/hadith-forty\?n=2/);
  await page.getByRole('button', { name: 'المشاهد في صحيح مسلم' }).click();
  await expect(page).toHaveURL(/unit=muslim-jibril/);
  await expect(page.getByText(unitChain('muslim-jibril'), { exact: false }).filter({ visible: true }).first()).toBeVisible();
  await expect(page.getByText('رسول الله ﷺ', { exact: true }).first()).toBeVisible();
  await page.getByRole('button', { name: 'رجوع' }).last().click();
  await expect(page).toHaveURL(/\/hadith-forty\?n=2/);
});

test('the library opens from the tools and goes back to them', async ({ page }) => {
  await open(page, '/');
  await openTool(page, 'المكتبة');
  await expect(page).toHaveURL(/\/books/);
  await page.getByRole('button', { name: 'رجوع' }).click();
  await expect(page.getByRole('link', { name: 'مدونتي', exact: true })).toBeVisible();
});

test('the bar is Quran, hadith, home, tarajim and scenes, and the mushaf opens from the Quran hub with the Quran button lit', async ({ page }) => {
  await open(page, '/');
  // Polled: under a full run the bar may not have drawn all its tabs when the page first answers.
  const bar = tab(page, 'الرئيسية').locator('..');
  await expect.poll(() => bar.getByRole('tab').evaluateAll(tabs => tabs.map(item => item.getAttribute('aria-label'))))
    .toEqual(['القرآن', 'الحديث', 'الرئيسية', 'التراجم', 'المشاهد']);
  await tab(page, 'التراجم').click();
  await expect(page.getByRole('textbox', { name: 'ابحث في التراجم' }).filter({ visible: true })).toBeVisible();
  await tab(page, 'القرآن').click();
  await page.getByRole('link', { name: 'المصحف', exact: true }).click();
  await expect(page).toHaveURL(/\/read/);
  await expect(tab(page, 'القرآن')).toHaveAttribute('aria-selected', 'true');
  // The reader hides its bars soon after the page opens (they stay in place but take no taps), and a tap on the page brings
  // them back. The hiding can come after the bar was seen, so whenever the Quran button cannot take a tap, the page is
  // tapped and the button tried again.
  const quranButton = () => expect(async () => {
    try {
      await tab(page, 'القرآن').click({ trial: true, timeout: 1500 });
    } catch (hidden) {
      await page.mouse.click(195, 400);
      throw hidden;
    }
    await tab(page, 'القرآن').click({ timeout: 1500 });
  }).toPass({ timeout: 20_000 });
  // With a tool left open under the Quran button, the button on the mushaf still goes to the hub.
  await quranButton();
  await page.getByRole('link', { name: 'الأقسام', exact: true }).click();
  await expect(page).toHaveURL(/\/oaths/);
  await tab(page, 'الرئيسية').click();
  await page.getByRole('button', { name: /^افتح المصحف حيث توقفت/ }).first().click();
  await expect(page).toHaveURL(/\/read/);
  await quranButton();
  await expect(page).toHaveURL(/\/quran$/);
});

// Owner, 2026-12-02: on a Sahih hadith «من أخرجه» is a list; the hadith itself is marked and does not open itself, the
// other books open theirs, and the Forty is named like every book, «الأربعين النووية ١». No line over the list (owner, 2026-12-03) and nothing of ours, such as «بعضه».
test('a Sahih hadith lists the books al-Nawawi names, its own row marked', async ({ page }) => {
  await open(page, '/hadith-sahih?book=bukhari&n=1');
  await expect(page.getByText('هذا الحديث', { exact: true })).toBeVisible();
  await expect(page.getByText(/ذكرها النووي|كما ذكر/)).toHaveCount(0);
  await expect(page.getByRole('link', { name: /^البخاري ١(،|$)/ })).toHaveCount(0);
  await expect(page.getByText('بعضه')).toHaveCount(0);
  await page.getByRole('link', { name: 'البخاري ٥٤', exact: true }).click();
  await expect(page).toHaveURL(/hadith-sahih\?book=bukhari&n=54/);
  await page.goBack();
  await page.getByRole('button', { name: 'افتح الأربعين النووية ١' }).click();
  await expect(page).toHaveURL(/hadith-forty\?n=1/);
});

// Owner, 2026-12-26: «قصة هذا الحديث», the story's name before its people, and the hadith's own reference not said again.
test("a hadith's story comes under its own title, without the hadith's reference again", async ({ page }) => {
  await open(page, '/hadith-sahih?book=bukhari&n=3904');
  await expect(page.getByRole('heading', { name: 'قصة هذا الحديث' }).first()).toBeAttached();
  await expect(page.getByText('صحيح البخاري، رقم ٣٩٠٤')).toHaveCount(0);
  await page.getByRole('link', { name: named('عبد خيره الله') }).click();
  await expect(page).toHaveURL(/\/story\?/);
});

// Owner, 2026-12-21: Dimad's story drew Muslim 868 as speaker bubbles while the hadith's own page showed only text. The
// Sahih page now draws the same telling from the story's speaker split, with «النص» to read it plain; the commentary
// that names a speaker is cited under the drawing, as on the story page.
test('a Sahih hadith told in a sira story is drawn with its speakers on its own page', async ({ page }) => {
  const speakersNamedBy = page.getByLabel(/^المصدر: الكوكب الوهاج/).filter({ visible: true });
  await open(page, '/hadith-sahih?book=muslim&n=868');
  await expect(page.getByRole('heading', { name: 'صحيح مسلم ٨٦٨' })).toBeVisible();
  await expect(page.getByText('صاحب السرية', { exact: true }).filter({ visible: true }).first()).toBeVisible();
  await expect(speakersNamedBy).toBeVisible();
  // «النص» stands again after the hadith (owner, 2026-12-25): the text opens from its start, and «حوار» goes back.
  await page.getByRole('button', { name: 'النص', exact: true }).filter({ visible: true }).last().click();
  await expect(page.getByRole('heading', { name: 'صحيح مسلم ٨٦٨' })).toBeInViewport();
  await expect(page.getByText('صاحب السرية', { exact: true }).filter({ visible: true })).toHaveCount(0);
  await expect(speakersNamedBy).toHaveCount(0);
  await page.getByRole('button', { name: 'حوار', exact: true }).filter({ visible: true }).first().click();
  await expect(page.getByText('صاحب السرية', { exact: true }).filter({ visible: true }).first()).toBeVisible();
});

type FilmWord = { text: string; x: number; width: number; y: number; size: number };
type Chip = { x: number; y: number; size: number };
type Filmed = { speed: number; firstWord: number; titleLines: number; cast: string[]; words: string[]; drawn: FilmWord[]; cover: Chip[]; safe: { left: number; right: number; bottom: number }; top: number; size: number };

// A long story draws its share pictures in passing frames first, so the film is whichever frame holds its pages.
async function filmFrame(page: Page) {
  const film = async () => {
    for (const frame of page.frames().filter(one => one !== page.mainFrame())) {
      if (await frame.evaluate(() => typeof (window as unknown as { pages?: unknown }).pages === 'object').catch(() => false)) return frame;
    }
    return null;
  };
  await expect.poll(async () => Boolean(await film()), { timeout: 30_000 }).toBe(true);
  return (await film())!;
}

async function filmed(page: Page): Promise<Filmed> {
  const recorder = await filmFrame(page);
  return recorder.evaluate((): Filmed => {
    type Block = { kind: string; words: string[]; lead?: string[] };
    const live = window as unknown as { INPUT: { speed: number; safe: Filmed['safe']; layout: { size: number }; film: { cast: { label: string }[]; blocks: Block[] } }; pages: { words: FilmWord[] }[]; wordAt: number[][]; cover: { chips: Record<string, Chip> }; head: { lines: number }; L: { textTop: number } };
    return { speed: live.INPUT.speed, firstWord: live.wordAt[0][0], titleLines: live.head.lines, cast: live.INPUT.film.cast.map(one => one.label), words: live.INPUT.film.blocks.flatMap(block => [...(block.lead ?? []), ...block.words]),
      drawn: live.pages.flatMap(one => one.words), cover: Object.values(live.cover.chips), safe: live.INPUT.safe, top: live.L.textTop, size: live.INPUT.layout.size };
  });
}

function drawnWell(seen: Filmed) {
  expect(seen.drawn.map(word => word.text)).toEqual(seen.words);
  for (const word of seen.drawn) {
    expect(word.size).toBe(seen.size);
    expect(word.x).toBeLessThanOrEqual(seen.safe.right + 0.5);
    expect(word.x - word.width).toBeGreaterThanOrEqual(seen.safe.left - 0.5);
    expect(word.y).toBeGreaterThanOrEqual(seen.top);
    expect(word.y).toBeLessThanOrEqual(seen.safe.bottom);
  }
  for (const chip of seen.cover) expect(chip.y + chip.size * 1.5).toBeLessThanOrEqual(seen.safe.bottom);
  // Owner, 2026-12-21: «ﷺ» never starts a line on its own; it stays with the name before it.
  // A closing mark, or a quote that closes, stays with the word before it too (review of #1700); an opening quote goes with the next.
  let open = false;
  const closes = seen.drawn.map(word => {
    const marks = (word.text.match(/"/g) ?? []).length;
    const closing = /^["».),،؛:!?؟…]+$/.test(word.text) && (!marks || open);
    if (marks % 2) open = !open;
    return closing;
  });
  const alone = seen.drawn.filter((word, i) => i > 0 && (word.text.startsWith('ﷺ') || closes[i]) && seen.drawn[i - 1].y !== word.y && seen.drawn[i - 1].size === word.size);
  expect(alone.map(word => word.text)).toEqual([]);
}

test('a hadith told with speakers shares as a video: every word once, inside the safe band, at the pace picked (owner, 2026-12-21)', async ({ page }) => {
  await open(page, '/hadith-sahih?book=muslim&n=868');
  await page.getByRole('button', { name: 'شارك صحيح مسلم ٨٦٨' }).click();
  await page.getByRole('button', { name: 'شارك كفيديو' }).click();
  await expect(page.getByRole('progressbar', { name: 'صنع الفيديو' })).toBeVisible({ timeout: 15_000 });
  const first = await filmed(page);
  expect(first.cast[0]).toBe('رسول الله ﷺ');
  expect(first.titleLines).toBe(1);
  drawnWell(first);
  for (const speed of [1.25, 1.5, 2]) {
    await page.getByRole('button', { name: /^سرعة الكلمات/ }).click();
    await expect(page.getByRole('button', { name: `سرعة الكلمات ${num(speed)}×` })).toBeVisible();
  }
  await expect.poll(async () => (await filmed(page)).speed).toBe(2);
  // Owner, 2026-12-21: the cover follows the pace too, not only the words.
  expect((await filmed(page)).firstWord).toBeLessThan(first.firstWord);
});

// Hudaybiyyah is the longest drawn story: twenty speakers on its cover and passages too long for one page, which carry on
// to the next page rather than shrink below the smallest size (review of the video, 2026-12-21).
test('the longest story films with its whole cast inside the frame and every word at one size', async ({ page }) => {
  const story = (stories as AppStory[]).find(one => one.slug === 'treaty-of-hudaybiyyah')!;
  await open(page, `/story?slug=${story.slug}`);
  await page.getByRole('button', { name: `شارك ${story.name}` }).click();
  await page.getByRole('button', { name: 'شارك كفيديو' }).click();
  const seen = await filmed(page);
  const speakers = new Set(story.reports[0].moments.flatMap(moment => moment.turns ?? []).flatMap(({ speaker }) => (speaker ? speakerLabel(speaker.name, speaker.person) : [])));
  expect(seen.cast).toHaveLength(speakers.size);
  expect(seen.cover).toHaveLength(speakers.size);
  drawnWell(seen);
});

for (const slug of ['islam-of-abu-dharr', 'islam-of-amr-ibn-absah', 'islam-of-amr-ibn-al-as']) {
  test(`${slug} films its closing quotes beside the words they close`, async ({ page }) => {
    const story = (stories as AppStory[]).find(one => one.slug === slug)!;
    await open(page, `/story?slug=${story.slug}`);
    await page.getByRole('button', { name: `شارك ${story.name}` }).click();
    await page.getByRole('button', { name: 'شارك كفيديو' }).click();
    drawnWell(await filmed(page));
    const starts = await (await filmFrame(page)).evaluate(() => {
      type Line = { words: { text: string }[] };
      const live = window as unknown as { INPUT: { frame: { width: number }; film: { blocks: { words: string[] }[] } }; wrap: (words: string[], size: number, width: number) => Line[] };
      const closing = (words: string[]) => {
        let open = false;
        return words.map(word => {
          const marks = (word.match(/"/g) ?? []).length;
          const closes = /^["».),،؛:!?؟…]+$/.test(word) && (!marks || open);
          if (marks % 2) open = !open;
          return closes;
        });
      };
      const found = { closing: 0, alone: [] as string[] };
      for (const block of live.INPUT.film.blocks) {
        const closes = closing(block.words);
        found.closing += closes.filter(Boolean).length;
        for (let width = live.INPUT.frame.width * 0.25; width <= live.INPUT.frame.width; width += 7) {
          let at = 0;
          for (const line of live.wrap(block.words, 40, width)) {
            if (at > 0 && closes[at]) found.alone.push(line.words[0].text);
            at += line.words.length;
          }
        }
      }
      return found;
    });
    expect(starts.closing).toBeGreaterThan(0);
    expect(starts.alone).toEqual([]);
  });
}

test.describe('the «تخريج الحديث» card', () => {
  test.use({ seed: { bookmarks: [{ id: 'hadith:nawawi:15#recorded', text: '', href: '', savedAt: Date.now() }] } });

  // Owner, 2026-12-06: the card shows the hadith as each collector wrote it, isnad included, and none of al-Nawawi's text;
  // its open button goes to the hadith's page.
  test('a saved card shows each collector\'s own wording and opens its hadith', async ({ page }) => {
    await open(page, '/library');
    await expect(page.getByRole('heading', { name: 'صحيح البخاري ٦٠١٨' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'صحيح مسلم ٤٧' })).toBeVisible();
    await expect(page.getByText(/^٦٠١٨ - .*فَلْيَقُلْ خَيْرًا/).filter({ visible: true }).first()).toBeVisible();
    await expect(page.getByText(/رواه البخاري ومسلم/)).toHaveCount(0);
    await page.getByRole('button', { name: 'افتح الحديث الخامس عشر' }).first().click();
    await expect(page).toHaveURL(/\/hadith-forty\?n=15/);
  });
});

// منظومة البيقوني (owner, 2026-12-04): the whole poem on one page, and a card for each term under its name; a verse of the
// poem opens the cards at its term, and the terms page finds a term by its name.
test('a verse of the Bayquniyya opens the terms cards at its term, and the terms search finds one', async ({ page }) => {
  await open(page, '/');
  await tab(page, 'الحديث').click();
  await page.getByRole('link', { name: 'منظومة البيقوني', exact: true }).click();
  await expect(page).toHaveURL(/\/bayquniyya$/);
  const muadal = verseOf(termNamed('المعضل')!.verses[0]);
  await page.getByRole('link').filter({ hasText: muadal.halves[0] }).click();
  await expect(page).toHaveURL(/\/hadith-terms/);
  const name = page.getByRole('heading', { name: 'المعضل، أنت هنا', exact: true });
  await expect(name).toBeInViewport();
  await page.getByRole('textbox', { name: 'ابحث عن مصطلح' }).filter({ visible: true }).fill('المرسل');
  await expect(page.getByRole('heading', { name: 'المرسل', exact: true })).toBeVisible();
  await expect(name).toHaveCount(0);
});

// Owner, 2026-12-12: the hadith of a unit page saves the drawn hadith card that «مدونتي» shows.
test('a hadith saved on its unit page comes up in «مدونتي» under «أحاديث»', async ({ page }) => {
  await open(page, '/hadith-unit?unit=muslim-jibril');
  await page.getByRole('button', { name: 'احفظ البطاقة' }).first().click();
  await open(page, '/library');
  await expect(page.getByText(/^حديث، محفوظ /)).toBeVisible();
  await expect(page.getByRole('button', { name: 'افتح الحديث في صحيح مسلم' })).toBeVisible();
});

// One home per content (owner, 2026-12-18; go 2026-12-20): Muslim's wording on a Forty page stops at the card cap, and «افتح» goes to its home, the Sahih hadith page.
test('Muslim\'s wording on a Forty page is capped and opens Muslim\'s own page', async ({ page }) => {
  await open(page, '/hadith-forty?n=2');
  await page.getByRole('tab', { name: 'مسلم ٨', exact: true }).click();
  const go = page.getByRole('button', { name: new RegExp(`^افتح .*مسلم ${num(8)}$`) });
  await go.scrollIntoViewIfNeeded();
  const card = page.getByTestId('feed-card').filter({ hasText: 'أَبُو خَيْثَمَةَ' }).first();
  expect(await innerHeight(card)).toBeLessThanOrEqual(Math.round(page.viewportSize()!.height * CARD_CAP_SHARE));
  await go.click();
  await expect(page).toHaveURL(/\/hadith-sahih\?book=muslim&n=8/);
});

// Owner, 2026-12-26: «افتح» under al-Bukhari's words stood there with nothing hidden, and a press only made it go. Vowel marks
// had counted as length; now it follows what is really cut. Owner, 2026-12-30: a tap opens and closes them, so no «افتح».
test('the bab\'s words open and close with a tap when some are hidden', async ({ page }) => {
  const whole = page.getByRole('button', { name: 'ترجمة البخاري للباب، افتحها كاملة' });
  const hadith = (n: number) => page.getByText(`الحديث ${num(n)}`, { exact: true });
  await open(page, '/hadith-kitab?book=bukhari&kitab=78&bab=17');
  await expect(hadith(5994)).toBeVisible();
  await expect(whole).toHaveCount(0);
  await open(page, '/hadith-kitab?book=bukhari&kitab=91&bab=8');
  await expect(whole).toBeVisible();
  const top = async () => (await hadith(6992).boundingBox())!.y;
  const cut = await top();
  await whole.click();
  await expect(whole).toHaveCount(0);
  await expect.poll(top).toBeGreaterThan(cut + 100);
  await page.getByRole('button', { name: 'ترجمة البخاري للباب، اطوِها' }).click();
  await expect(whole).toBeVisible();
});

test('Home opens a Sahih from a phrase outside its opening', async ({ page }) => {
  await open(page, '/search');
  await page.getByLabel('ابحث في كل شيء').fill('حتى ترفع الفرس حافرها');
  const hit = page.getByRole('link', { name: /صحيح البخاري ٦٠٠٠/ }).first();
  await expect(hit).toContainText('حَتَّى تَرْفَعَ الْفَرَسُ حَافِرَهَا');
  await hit.click();
  await expect(page).toHaveURL(/hadith-sahih\?book=bukhari&n=6000/);
});

test('a Sahih finds a number and keeps the query when switching from headings to reports', async ({ page }) => {
  await open(page, '/hadith-book?book=bukhari');
  const field = page.getByLabel('ابحث في صحيح البخاري');
  await field.fill('٦٠١٨');
  await page.getByRole('link', { name: /صحيح البخاري ٦٠١٨/ }).click();
  await expect(page).toHaveURL(/hadith-sahih\?book=bukhari&n=6018/);
  await page.goBack();
  await field.fill('حتى ترفع الفرس حافرها');
  await page.getByRole('button', { name: 'ابحث في نصوص الأحاديث' }).click();
  await expect(field).toHaveValue('حتى ترفع الفرس حافرها');
  await expect(page.getByRole('link', { name: /صحيح البخاري ٦٠٠٠/ })).toBeVisible();
});

test('a deep match in Muslim opens at the marked words and keeps the start reachable', async ({ page }) => {
  await open(page, '/hadith');
  await page.getByLabel('ابحث في الصحيحين').fill('رعاء الشاء');
  const phrase = 'رِعَاءَ الشَّاءِ';
  const hit = page.getByRole('link', { name: /صحيح مسلم ٨،/ }).first();
  await expect(hit).toContainText(phrase);
  await hit.click();
  await expect(page).toHaveURL(/hadith-sahih\?book=muslim&n=8/);
  const mark = page.getByText(phrase, { exact: true }).filter({ visible: true }).last();
  await expect(mark).toBeInViewport();
  await expect(mark).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  const title = page.getByText('صحيح مسلم ٨', { exact: true }).filter({ visible: true }).first();
  await title.scrollIntoViewIfNeeded();
  await expect(title).toBeInViewport();
});
