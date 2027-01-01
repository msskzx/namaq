import { test as base, expect, type Locator, type Page } from '@playwright/test';
import { DAILY_TOPICS, INTERESTS, interestOf, SECTIONS } from '../../shared/interests';
import { FEED_QUIZ_NAMES, type FeedQuizKind } from '../../shared/quiz/feedQuiz';

/** What the app keeps in localStorage on the web (mobile/src/lib/deviceStorage.ts), set before the first script runs. */
export type Seed = Record<string, unknown>;

const DAY = 86_400_000;

/** A returning user: one saved ayah, one forgotten ayah and one reflection note. */
export const returningUser = (now = Date.now()): Seed => ({
  bookmarks: [{ id: 'ayah:2:255', text: 'ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ', href: '/quran/read/ayah/2/255', savedAt: now - 1000 }],
  'ayah-forgot': { '18:10': { forgot: 1, at: now - DAY } },
  'ayah-notes': { '2:255': { text: 'تأمل في الحي القيوم', at: now } },
});

type Fixtures = {
  /** Keys to put in localStorage before the page loads. The welcome is marked done unless `interests-asked` is set to null. */
  seed: Seed;
  /** Uncaught errors and console errors; each test fails if any are left at the end. */
  errors: string[];
  /** Whether the end-of-test check for a button inside a button runs (on by default). */
  nested: boolean;
  noNestedButtons: void;
};

const IGNORED = /Download the React DevTools|favicon/;
const BUTTON = ':is(button, [role="button"])';
/** A button that sits inside another; exported for its own test. */
export const NESTED = `${BUTTON} ${BUTTON}`;

export const test = base.extend<Fixtures>({
  seed: [{}, { option: true }],
  errors: [async ({ page }, use) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(`pageerror: ${error.message}`));
    page.on('console', message => {
      if (message.type() === 'error' && !IGNORED.test(message.text())) errors.push(`console: ${message.text()}`);
    });
    await use(errors);
    expect(errors, 'errors on the page').toEqual([]);
  }, { auto: true }],
  /**
   * No button inside another button on the page a test ends on (guard proposal 20, R0055): a pressable card that holds a
   * button disables it on the web and hides it from screen readers on phones. Set `nested` to false where a test ends on
   * a page closed or gone.
   */
  nested: [true, { option: true }],
  noNestedButtons: [async ({ page, nested }, use) => {
    await use();
    if (!nested || page.isClosed()) return;
    const inner = await page.locator(NESTED).evaluateAll(found => found.map(element => element.getAttribute('aria-label') ?? element.textContent?.slice(0, 40) ?? ''));
    expect(inner, 'buttons inside another button').toEqual([]);
  }, { auto: true }],
  page: async ({ page, seed }, use) => {
    const { interests, ...rest } = seed;
    const fresh = rest['interests-asked'] === null;
    const items = typeof interests === 'string' ? JSON.stringify(seedItems(JSON.parse(interests))) : fresh ? null : '[]';
    const values = { 'interests-asked': '1', ...rest, 'interest-items': items };
    await page.addInitScript(entries => {
      if (sessionStorage.getItem('e2e-seeded')) return;
      sessionStorage.setItem('e2e-seeded', '1');
      for (const [key, value] of Object.entries(entries)) {
        if (value === null) continue;
        localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
      }
    }, values);
    await use(page);
  },
});

export { expect };

/**
 * The `interests` seed names interests or single cards and questions; the app keeps the cards and questions
 * (`interest-items`), with every «كل يوم» topic, as a reader who opened one interest would have. Unseeded, nothing is picked,
 * which shows everything.
 */
export const seedItems = (names: readonly string[]) => [...DAILY_TOPICS.map(topic => topic.id as string),
  ...names.flatMap(name => { const interest = INTERESTS.find(each => each.id === name); return interest ? [...interest.cards, ...interest.quizzes] : [name]; })];

/** Opens a route and waits until the app has drawn it. */
export async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator('#root')).not.toBeEmpty();
}

/** Scrolls the page's scroller to its end with the wheel, as a reader flicking to the bottom: a feed asks for its next cards
 * only when the end is near, so a test waiting for a card further down reaches it in one scroll per batch. */
export async function wheelToEnd(page: Page) {
  const { width, height } = page.viewportSize()!;
  await page.mouse.move(width / 2, height / 2);
  const left = await page.evaluate(([x, y]) => {
    for (let box = document.elementFromPoint(x, y); box; box = box.parentElement) {
      if (/auto|scroll/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight) return box.scrollHeight - box.clientHeight - box.scrollTop;
    }
    return 0;
  }, [width / 2, height / 2]);
  await page.mouse.wheel(0, left);
}

/** Opens the mutashabih tab, which opens on its index by surah, and its first row: the first card, among all the tab's cards. */
export async function openCards(page: Page) {
  await open(page, '/branches');
  await page.getByRole('link', { name: /^الفَاتِحَةْ ١: / }).first().click();
  await expect(page.getByLabel(/^الشجرة ١ من /)).toBeAttached();
}

/** A long press: hold the pointer down on the element's centre. */
export async function longPress(page: Page, target: Locator, ms = 900) {
  // The mushaf page measures its lines and draws again once, so the target is looked up afresh for the press.
  const box = await expect.poll(() => target.boundingBox()).not.toBeNull().then(() => target.boundingBox());
  if (!box) throw new Error('long press target is not on screen');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(ms);
  await page.mouse.up();
}

/** A section of the long-press menu: the sheet over the ayah opens on its tafsir, and each tab shows another in place. */
export const menuTab = (page: Page, name: string) => page.getByRole('tab', { name, exact: true }).filter({ visible: true }).last();

/** A finger held on `from` (`hold` ms) until it lifts, then moved in small steps to `to` (a point on the page), held there `ms`, and let go. */
export async function drag(page: Page, from: Locator, to: { x: number; y: number }, ms = 200, hold = 400) {
  const box = (await from.boundingBox())!;
  const touch = await page.context().newCDPSession(page);
  const at = (type: 'touchStart' | 'touchMove' | 'touchEnd', x: number, y: number) =>
    touch.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const start = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await at('touchStart', start.x, start.y);
  await page.waitForTimeout(hold);
  for (let step = 1; step <= 12; step++) {
    await at('touchMove', start.x + ((to.x - start.x) * step) / 12, start.y + ((to.y - start.y) * step) / 12);
    await page.waitForTimeout(16);
  }
  await page.waitForTimeout(ms);
  await at('touchEnd', to.x, to.y);
  await touch.detach();
}

/**
 * A sideways swipe on the screen's pager (mobile/src/ui/Pager.tsx), let go `pages` pages on (negative for back, a fraction
 * for a finger lifted mid-page). A finger's drag does not scroll on the web, so the swipe sets the pager's scroll where the
 * finger would leave it; the pager is mirrored for Arabic, so the next page is the larger scrollLeft. A sheet's pager comes
 * after the page's in the document, so the last shown one is the one on top, and the finger waits for a slide in flight
 * (a tab tap) to land.
 */
export async function swipePager(page: Page, pages: number) {
  const pager = await page.waitForFunction(() => {
    const shown = [...document.querySelectorAll('div')].filter(div => getComputedStyle(div).scrollSnapType.startsWith('x')
      && div.scrollWidth > div.clientWidth * 1.5 && div.clientWidth > 0 && !div.closest('[aria-hidden="true"]')).pop();
    return shown && shown.scrollLeft % shown.clientWidth === 0 ? shown : null;
  });
  await pager.evaluate((div, by) => { (div as HTMLElement).scrollLeft += by * (div as HTMLElement).clientWidth; }, pages);
}

/** The middle of an element, to drag something onto it. */
// A click on a pin while the map glides makes the browser scroll the clipped map to reach it, which no finger can do.
export async function onceStill(target: Locator) {
  await expect(async () => {
    const before = await target.boundingBox();
    await target.page().waitForTimeout(300);
    expect(await target.boundingBox()).toEqual(before);
    expect(before).not.toBeNull();
  }).toPass();
  return target;
}

export const middle = async (target: Locator) => {
  const box = (await target.boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

/**
 * The indices of a locator's matches that sit wholly inside the screen's width. The tree and compare pagers keep their
 * neighbouring cards drawn beside the screen, so a page holds their buttons too.
 */
export async function onScreen(page: Page, target: Locator): Promise<number[]> {
  const width = page.viewportSize()!.width;
  const shown: number[] = [];
  for (let i = 0; i < await target.count(); i++) {
    const box = await target.nth(i).boundingBox();
    if (box && box.x >= 0 && box.x + box.width <= width) shown.push(i);
  }
  return shown;
}

/** From home, through the tools page. */
export async function openTool(page: Page, name: 'مدونتي' | 'المكتبة' | 'الأذكار' | 'القبلة والصلاة') {
  await page.getByRole('link', { name: doorTo('الأدوات') }).filter({ visible: true }).click();
  await page.getByRole('link', { name: doorTo(name) }).filter({ visible: true }).click();
}

/** The tab bar at the bottom (mobile/src/ui/TabBar.tsx). */
export const tab = (page: Page, name: 'القرآن' | 'الحديث' | 'الرئيسية' | 'التراجم' | 'المشاهد') => page.getByRole('tab', { name, exact: true });

/**
 * Reciting hides the mushaf's top bar and the tab bar, whichever way it began (guard proposal 18; Reader.tsx hides them in
 * one place). A hidden bar slides off the screen, so its buttons leave the viewport.
 */
export async function reciteBarsHidden(page: Page) {
  await expect(page.getByRole('button', { name: 'أظهر الآية التالية' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'فهرس السور والبحث' })).not.toBeInViewport();
  await expect(tab(page, 'القرآن')).not.toBeInViewport();
}

/** What the app keeps under a localStorage key, parsed. */
export const stored = <T = unknown>(page: Page, key: string) =>
  page.evaluate(k => { const value = localStorage.getItem(k); return value === null ? null : JSON.parse(value); }, key) as Promise<T | null>;

/** The mushaf page the reader is on (mobile/src/components/Reader.tsx keeps it in `reader-place`). */
export const readerPage = async (page: Page) => (await stored<{ page: number }>(page, 'reader-place'))?.page ?? null;

/**
 * A link that shows an ayah pushes the mushaf at it in the tab you are in (docs/plans/links-stay-in-tab.md): the address names
 * the ayah, and the pushed reader's index marks «أنت هنا» on the last row that starts on or before `onPage`.
 */
export const mushafAt = async (page: Page, key: string, onPage: number) => {
  const [surah, ayah] = key.split(':');
  await expect(page).toHaveURL(new RegExp(`/mushaf\\?at=${surah}(%3A|:)${ayah ?? '\\d+'}(&|$)`));
  await page.getByRole('button', { name: 'فهرس السور والبحث' }).filter({ visible: true }).click();
  await expect(page.getByRole('link', { name: /، أنت هنا$/ })).toHaveCount(1);
  const rows = await page.getByRole('link', { name: /، ص [٠-٩]+/ }).evaluateAll(links => links.map(link => link.getAttribute('aria-label') ?? ''));
  const pageOf = (name: string) => Number(name.match(/، ص ([٠-٩]+)/)![1].replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))));
  const here = rows.findIndex(name => name.endsWith('، أنت هنا'));
  expect(pageOf(rows[here])).toBeLessThanOrEqual(onPage);
  if (here + 1 < rows.length) expect(pageOf(rows[here + 1])).toBeGreaterThan(onPage);
};

/** The first box of every quiz blank whose name matches (a regex source): recite mode's boxes (owner, 2026-11-19). */
export const firstBoxes = (page: Page, name: string) => page.getByRole('button', { name: new RegExp(`^${name}، الكلمة ١(:|$)`) });

/**
 * Writes a quiz blank in its recite-mode boxes: a tap on its first box, then one word a box into the hidden field, as many
 * words as the blank has boxes. Tashkeel is left out, as people type.
 */
export async function writeBlank(page: Page, name: string, text: string, nth = 0) {
  const first = firstBoxes(page, name).nth(nth);
  const label = (await first.getAttribute('aria-label'))!.split('،')[0];
  const boxes = await page.getByRole('button', { name: new RegExp(`^${label}، `) }).count() / await firstBoxes(page, label).count();
  await first.click();
  const field = page.getByRole('textbox', { name: 'اكتب الكلمة', exact: true });
  for (const word of text.split(' ').slice(0, boxes)) await field.fill(`${word.replace(/[ً-ٰٟۖ-ۭ]/g, '').replace(/ٱ/g, 'ا')} `);
}

/**
 * A reference is a source line under its card or sheet; a tap opens the books with their pages (owner, 2026-11-20).
 * `book` picks the line by the books it names; the first line otherwise.
 */
export async function openSource(page: Page, book?: string) {
  await page.getByRole('button', { name: book ? `المصدر: ${book}` : /^المصدر: / }).first().click();
  await expect(page.getByRole('heading', { name: 'المصادر', exact: true })).toBeVisible();
}

/**
 * A tap on the shade above the open sheet or menu closes it, as a finger does on the phone.
 * Not Escape: react-native-web hears Escape only once the modal is the active one, which it becomes an effect after it
 * shows, so a press right after the sheet appears is lost and the sheet stays open.
 */
export async function tapOutside(page: Page) {
  const modals = page.locator('[aria-modal]');
  const open = await modals.count();
  // Above every sheet and menu: the screen's top bar, under the shade.
  await page.mouse.click(page.viewportSize()!.width / 2, 40);
  await expect(modals).toHaveCount(open - 1);
}

/** The hint sheet slides away before the question takes taps again; its shade catches a tap until then.
 * The button sits at the end of the sheet's scroll: a tap while that scroll still moves only stops it, as on a phone,
 * so tap once the button has stayed in one place (party.spec on a busy runner, #1701). */
export async function backToQuestion(page: Page) {
  const modals = page.locator('[aria-modal]');
  const open = await modals.count();
  const back = page.getByRole('button', { name: 'رجوع إلى السؤال' });
  await back.scrollIntoViewIfNeeded();
  let last = '';
  await expect.poll(async () => {
    const now = JSON.stringify(await back.boundingBox());
    const still = now === last;
    last = now;
    return still;
  }, { intervals: [300] }).toBe(true);
  await back.click();
  await expect(modals).toHaveCount(open - 1);
}

/** A tap above the source sheet closes it, back to what was under it. */
export async function closeSource(page: Page) {
  await tapOutside(page);
  await expect(page.getByRole('heading', { name: 'المصادر', exact: true })).toHaveCount(0);
}

// Names show as al-Dhahabi vowels them (owner, 2026-12-06): a test names a person bare, and the marks between letters
// are optional.
const MARKS = '[\\u064B-\\u0652\\u0670]*';
export const loose = (re: RegExp) => new RegExp(re.source.replace(/([ء-ي])(?![ً-ْٰ])/gu, `$1${MARKS}`), re.flags);
/** A section's card: its name, then the line that says what it holds. */
export const doorTo = (name: string) => new RegExp(`^${name}(،|$)`);
export const named = (text: string, whole = true) => {
  const source = text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return loose(new RegExp(whole ? `^${source}$` : source));
};

/** Only what the shown page holds: a pager keeps the pages beside it drawn, hidden from VoiceOver (R0078). */
export const shown = (target: Locator) => target.and(target.page().locator(':not([aria-hidden="true"] *)'));

// What a finger could scroll inside `target`: a box that lets its overflow scroll and holds more than it shows.
export const scrollersIn = (target: Locator) => target.evaluate(root => [root, ...root.querySelectorAll('*')].filter(node => {
  const { overflowY } = getComputedStyle(node);
  return (overflowY === 'auto' || overflowY === 'scroll') && node.scrollHeight > node.clientHeight + 1;
}).length);

// The height a card draws inside its own padding and border, to set against the cap the card stops at.
export const innerHeight = (card: Locator) => card.evaluate(node => {
  const style = getComputedStyle(node);
  const edges = ['paddingTop', 'paddingBottom', 'borderTopWidth', 'borderBottomWidth'] as const;
  return Math.round(node.getBoundingClientRect().height - edges.reduce((sum, edge) => sum + parseFloat(style[edge]), 0));
});

/** Picks question kinds on the solo setup, which opens with none: each in its subject's sheet (owner, 2026-12-30). */
export const pickKinds = async (page: Page, ...kinds: FeedQuizKind[]) => {
  for (const { id, name } of SECTIONS) {
    const here = kinds.filter(kind => interestOf(kind)?.section === id);
    if (!here.length) continue;
    await page.getByRole('button', { name: new RegExp(`^${name}`) }).click();
    for (const kind of here) await page.getByRole('checkbox', { name: FEED_QUIZ_NAMES[kind], exact: true }).click();
    await page.getByRole('button', { name: 'تم', exact: true }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  }
};
