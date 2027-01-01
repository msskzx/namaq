import { expect, open, pickKinds, tab, test, type Seed } from './fixtures';
import { num } from '../../shared/quran/arabicNumber';
import { BATTLES, openContent, phoneDb } from '../phoneContent';
import { MAP_MARK } from '../../shared/battles/map';
import type { Page } from '@playwright/test';

test.beforeAll(async () => { await openContent(); });

const pickedStop = (page: Page, name: string | RegExp) => page.getByRole('button', { name, exact: true }).and(page.locator('[aria-selected="true"]'));
/** The map is drawn a moment before it listens to the finger: its gestures set `touch-action: none` when they are attached. */
const untilMapListens = (page: Page, x: number, y: number) => page.waitForFunction(([left, top]) => {
  for (let at = document.elementFromPoint(left, top); at; at = at.parentElement) if (getComputedStyle(at).touchAction === 'none') return true;
  return false;
}, [x, y]);

// The maps page (owner, 2026-12-04; sketch /mnt/project-files/maps-page/sketch/ruler-final-dark.png): one map of every place,
// one timeline of years on a ruler with the undated last, every pin with its book, a search in the top bar that finds a
// battle in place, and the feed's year card opening it at its year.
test('the tarajim tab opens the maps; a year on the ruler lights its places and a search finds a battle in place with its book', async ({ page }) => {
  await open(page, '/');
  await tab(page, 'التراجم').click();
  await page.getByRole('link', { name: 'الخريطة' }).click();
  await expect(page.getByRole('tab', { name: 'في حياته ﷺ' })).toHaveCount(0);
  await page.getByRole('button', { name: 'السنة ٩' }).click();
  await expect(pickedStop(page, 'السنة ٩')).toBeVisible();
  await expect(page.getByRole('img', { name: /^خريطة: .*تبوك/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /^غزوة تبوك/ })).toBeVisible();
  // The colour key waits behind its button so the year row stays one line, as in a maps app (owner, 2026-12-20).
  await expect(page.getByText('مواضع السنة المختارة')).toHaveCount(0);
  await page.getByRole('button', { name: 'الطبقات' }).click();
  await expect(page.getByText('مواضع السنة المختارة')).toBeVisible();
  await page.getByRole('button', { name: 'السنة ١٥' }).click();
  await expect(page.getByRole('button', { name: /^معركة اليرموك/ })).toBeVisible();

  // A search covers the map with its results, as in a maps app, and a pick goes back to the map (owner, 2026-12-20).
  await page.getByLabel('ابحث في الخريطة').fill('اليرموك');
  await expect(page.getByRole('heading', { name: 'الغزوات والمعارك' })).toBeVisible();
  await page.getByRole('button', { name: 'معركة اليرموك', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'الغزوات والمعارك' })).toHaveCount(0);
  // A pick finds its battle in place (owner, 2026-12-04): no second sheet; its year opens on its card and its pin is ringed.
  await expect(page.getByRole('dialog')).toHaveCount(0);
  // The whole card is its battle's button (owner, 2026-12-04: a tap on a card opens it), named by its own words so the quote is read out.
  await expect(page.getByRole('button', { name: /^معركة اليرموك.+/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /^(?!افتح ).*اليرموك، أنت هنا$/ })).toBeVisible();
  // A source line under the card opened the source when the battle was meant, so the sources are on the battle's page (owner, 2027-01-01).
  await expect(page.getByRole('button', { name: /^المصدر: .*معجم البلدان/ })).toHaveCount(0);
  // The panel writes the picked stop's name once, under the ruler, and the last stop's short (owner, 2026-12-22).
  await expect(pickedStop(page, 'السنة ١٥')).toBeVisible();
  await page.getByRole('button', { name: 'لم يذكر المصدر سنتها' }).click();
  await expect(pickedStop(page, 'لم يذكر المصدر سنتها')).toHaveText('بلا سنة');
  await expect(page.getByText('لم يذكر المصدر سنتها')).toHaveCount(0);

  // The map's one-finger drag leaves the back edge free (skeptic, PR 1684): the way back from the map still works.
  await page.getByRole('button', { name: 'رجوع' }).last().click();
  await expect(page.getByRole('link', { name: 'الخريطة' })).toBeVisible();
});

// Owner, 2026-12-25 (sketch /mnt/project-files/map-opening/opening-dark.png): the map opens on dots with nothing chosen;
// «الغزوات» lights every battle, and a pin tapped there opens its battle's card without leaving them.
test('the map opens with nothing chosen, and «الغزوات» shows every battle, each card with its year', async ({ page }) => {
  await open(page, '/atlas');
  await expect(page.getByRole('button', { name: 'خيبر', exact: true })).toBeVisible();
  await expect(page.getByRole('radio', { checked: true })).toHaveCount(0);
  await expect(pickedStop(page, /^السنة /)).toHaveCount(0);
  const battles = page.getByRole('radio', { name: 'الغزوات', exact: true });
  await battles.click();
  await page.getByRole('button', { name: 'القادسية', exact: true }).click();
  await expect(battles).toBeChecked();
  await expect(page.getByRole('button', { name: /^معركة القادسية.*السنة ١٥ للهجرة/ })).toBeVisible();
});

// Owner, 2026-12-24 (docs/plans/maps/empires-layer.md): the year picked on the ruler colours the lands of the Romans, the
// Persians and the Muslims, with two lines above the card, a switch that hides both, and the books the borders come from.
test('a picked year draws the borders of its states above the card, with their sources and a switch, and reaches the year of the reconciliation', async ({ page }) => {
  await open(page, '/atlas?year=15');
  const said = page.getByText('مصر للروم، والمسلمون يفتحون الشام والعراق');
  const state = page.getByRole('img', { name: /^خريطة: / }).getByText('المسلمون', { exact: true });
  await expect(said).toBeVisible();
  await expect(state).toBeVisible();
  await page.getByRole('button', { name: 'الطبقات' }).click();
  await page.getByRole('button', { name: 'مصدر الحدود' }).click();
  await expect(page.getByRole('dialog').getByText('حدود تقريبية')).toBeVisible();
  await expect(page.getByRole('dialog').getByText('فصالحوا أهل بصرى، فكانت أول ما فتح من مدائن الشام')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('switch', { name: 'حدود الدول' }).click();
  await expect(said).toHaveCount(0);
  await expect(state).toHaveCount(0);
  await page.getByRole('switch', { name: 'حدود الدول' }).click();
  await page.getByRole('button', { name: 'السنة ٤١' }).click();
  await expect(page.getByText('الشام ومصر والعراق وبلاد فارس للمسلمين')).toBeVisible();
});

// Review of PR 2018: on a phone with a notch the two lines covered the pin of the open card. Year 8 reaches from Mu'tah to al-Ta'if.
for (const [width, height, top, bottom] of [[375, 667, 20, 0], [393, 852, 62, 34], [440, 956, 62, 34]]) test(`every lit pin of a year is named and stands clear between the ruler and what lies over the map, on ${width} by ${height}`, async ({ page }) => {
  await page.setViewportSize({ width, height });
  const client = await page.context().newCDPSession(page);
  await client.send('Emulation.setSafeAreaInsetsOverride', { insets: { top, bottom } });
  await open(page, '/atlas?year=8');
  const card = page.getByRole('button', { name: /^غزوة مؤتة/ });
  await expect(card).toBeVisible();
  const note = page.getByText('في حياة رسول الله ﷺ');
  const over = (await ((await note.count()) ? note : card).boundingBox())!;
  const ruler = (await pickedStop(page, 'السنة ٨').boundingBox())!;
  const lit = page.getByRole('img', { name: /^خريطة: / }).locator('circle[fill-opacity]');
  await expect.poll(async () => {
    const pins = await lit.evaluateAll(dots => dots.map(dot => dot.nextElementSibling!.getBoundingClientRect()).map(({ top: from, bottom: to }) => [from, to]));
    return pins.length > 1 && pins.every(([from, to]) => from >= ruler.y + ruler.height && to <= over.y);
  }).toBe(true);
  await open(page, '/atlas?year=15');
  for (const name of ['القادسية', 'اليرموك']) await expect(page.getByRole('img', { name: /^خريطة: / }).locator('text', { hasText: name }).first()).toBeAttached();
});

// Owner, 2026-12-25: «The map should follow the card», and the cards of a year must not change size as they are swiped.
test('the map follows the swiped battle in the order of the book, and the cards of a year have one height', async ({ page }) => {
  await open(page, '/atlas?year=8');
  const cards = ['غزوة مؤتة', 'فتح مكة', 'غزوة حنين', 'غزوة الطائف'];
  await expect(page.getByRole('button', { name: cards[0] }).first()).toBeVisible();
  const list = page.locator('div').filter({ hasText: cards[0] }).filter({ hasText: cards[3] }).last();
  const tall = await list.evaluate((from, names) => {
    const within = [...from.querySelectorAll('*')];
    return names.map(name => {
      let at = within.find(each => each.children.length === 0 && each.textContent === name) ?? null;
      while (at && getComputedStyle(at).borderTopWidth === '0px') at = at.parentElement;
      return Math.round(at?.getBoundingClientRect().height ?? 0);
    });
  }, cards);
  expect(tall[0]).toBeGreaterThan(100);
  expect(new Set(tall).size).toBe(1);
  const found = page.getByRole('img', { name: /^خريطة: / }).locator('circle[fill-opacity]');
  const across = async () => (await found.evaluateAll(dots => dots.map(dot => { const { left, width } = dot.nextElementSibling!.getBoundingClientRect(); return { width, middle: left + width / 2 }; }))).sort((a, b) => b.width - a.width)[0].middle;
  const middle = page.viewportSize()!.width / 2;
  for (const step of [1, 2]) {
    await list.evaluate((from, to) => {
      const pages = [...from.querySelectorAll('*'), from, from.parentElement!, from.parentElement!.parentElement!].find(each => getComputedStyle(each).scrollSnapType.startsWith('x'))!;
      pages.scrollBy({ left: Math.sign(to) * pages.firstElementChild!.firstElementChild!.getBoundingClientRect().width, behavior: 'smooth' });
    }, step);
    await expect(page.getByText(cards[step]).first()).toBeInViewport();
    await expect.poll(async () => Math.abs(await across() - middle)).toBeLessThan(12);
  }
});

// Review of PR 2039: both left the map half way between two battles.
test('a year picked while a card slides goes home, and a finger on the map ends the following', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const spread = () => page.locator('img[src*="maps/relief-"]').first().evaluate(relief => Math.round(relief.getBoundingClientRect().width));
  const slideTo = (share: number) => page.getByText('غزوة مؤتة', { exact: true }).first().evaluate((from, to) => {
    let list: HTMLElement | null = from as HTMLElement;
    while (list && !list.dataset.slid && !getComputedStyle(list).scrollSnapType.startsWith('x')) list = list.parentElement;
    list!.dataset.slid = 'true';
    list!.style.scrollSnapType = 'none';
    const sign = getComputedStyle(list!).direction === 'rtl' ? -1 : 1;
    list!.scrollLeft = sign * to * list!.firstElementChild!.firstElementChild!.getBoundingClientRect().width;
  }, share);
  const slide = async (from: number, to: number) => { for (let step = 1; step <= 8; step++) { await slideTo(from + ((to - from) * step) / 8); await page.waitForTimeout(30); } };
  const still = async () => { const first = await spread(); await page.waitForTimeout(700); expect(await spread()).toBe(first); return first; };

  await open(page, '/atlas?year=5');
  await expect(page.getByRole('button', { name: /^غزوة بني المصطلق/ })).toBeVisible();
  await page.waitForTimeout(900);
  const home = await still();

  await open(page, '/atlas?year=8');
  await expect(page.getByRole('button', { name: /^غزوة مؤتة/ })).toBeVisible();
  await page.waitForTimeout(900);
  const wide = await spread();
  await slide(0, 0.8);
  expect(await spread()).toBeGreaterThan(wide * 1.3);
  await page.getByRole('button', { name: 'السنة ٥', exact: true }).click();
  await expect.poll(spread).toBe(home);
  expect(await still()).toBe(home);

  await open(page, '/atlas?year=8');
  await expect(page.getByRole('button', { name: /^غزوة مؤتة/ })).toBeVisible();
  await page.waitForTimeout(900);
  await slide(0, 0.4);
  const { width, height } = page.viewportSize()!;
  await page.mouse.move(width * 0.7, height * 0.5);
  await page.mouse.down();
  await page.mouse.move(width * 0.7 - 30, height * 0.5 - 20, { steps: 4 });
  const held = await still();
  await slide(0.4, 0.95);
  expect(await spread()).toBe(held);
  await page.mouse.up();
  await slide(0.95, 1);
  expect(await still()).toBe(held);
});

// Owner, 2026-12-25 (clip /mnt/project-files/map-opening/a2-page-peeks-dark.mp4): the top of the place's page peeks from the
// bottom of the map and follows the finger until it is the page; the map above it, tapped, is the way back.
test('a place rises from the map into its page by a tap or a pull, and goes back down the same ways', async ({ page }) => {
  await open(page, '/atlas');
  await page.getByRole('button', { name: 'خيبر', exact: true }).click();
  const peek = page.getByRole('button', { name: /^خيبر، الغزوات/ });
  const toMap = page.getByRole('button', { name: 'ارجع إلى الخريطة' });
  const kinds = page.getByRole('radio', { name: 'الغزوات', exact: true });
  const pull = async (y: number, by: number) => {
    const x = page.viewportSize()!.width / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + by, { steps: 10 });
    await page.mouse.up();
  };
  await peek.click();
  await expect(toMap).toBeVisible();
  await expect(kinds).not.toBeInViewport();
  await toMap.click();
  await expect(kinds).toBeInViewport();
  await expect(peek).toBeVisible();
  await page.waitForTimeout(600);
  await pull((await peek.boundingBox())!.y + 40, -350);
  await expect(toMap).toBeVisible();
  // Review of PR 2000: back from a page opened here, this page had dropped to its peek with no way back on the screen.
  await page.getByRole('button', { name: /غزوة خيبر/ }).or(page.getByRole('link', { name: /غزوة خيبر/ })).first().click();
  await expect(page).toHaveURL(/\/battle\?slug=khaybar/);
  await page.goBack();
  await page.waitForTimeout(600);
  expect((await toMap.boundingBox())!.y).toBeLessThan(10);
  await pull(500, 350);
  await expect(peek).toBeVisible();
  await expect(kinds).toBeInViewport();
});

test('a dot that holds several places zooms in and lists the ones too near to part', async ({ page }) => {
  await open(page, '/atlas');
  await page.getByRole('button', { name: /المدينة/ }).click();
  await page.getByRole('button', { name: 'أحد', exact: true }).click();
  await expect(page.getByRole('button', { name: /^أحد، الغزوات/ })).toBeVisible();
});

// Owner, 2026-12-22 (sketch /mnt/project-files/battles-map-redesign/battles-list-dark.png): some battles have no pin, so the
// empty search field opens them all under their years; «رجوع» closes the list, not the page, and the field opens it again.
test('a tap on the empty search lists every battle under its year, back closes the list, and a pick opens its card', async ({ page }) => {
  await open(page, '/atlas?year=2');
  const search = page.getByLabel('ابحث في الخريطة');
  const undated = page.getByRole('heading', { name: 'لم يذكر المصدر سنتها' });
  await expect(pickedStop(page, 'السنة ٢')).toBeVisible();
  await search.click();
  for (const battle of BATTLES) await expect(page.getByRole('button', { name: battle.name, exact: true })).toHaveCount(1);
  await expect(undated).toHaveCount(1);
  await page.getByRole('button', { name: 'رجوع' }).last().click();
  await expect(undated).toHaveCount(0);
  await expect(pickedStop(page, 'السنة ٢')).toBeVisible();
  await search.click();
  const unplaced = BATTLES.find(battle => !battle.place && battle.year?.value === 3)!;
  await page.getByRole('button', { name: unplaced.name, exact: true }).click();
  await expect(pickedStop(page, 'السنة ٣')).toBeVisible();
  await expect(page.getByRole('button', { name: new RegExp(`^${unplaced.name}.+`) })).toBeVisible();
});

// Owner, 2026-12-23 (sketch /mnt/project-files/map-everything/everything-dark.png, option أ): one map for all that has a place,
// a row of kinds under the search, the year ruler only with the battles, and a tap on a place shows its card.
test('a kind keeps its own places on the map, and a tapped place shows a card that opens its page', async ({ page }) => {
  await open(page, '/atlas?year=2');
  const kind = (name: string) => page.getByRole('radio', { name, exact: true });
  const map = page.getByRole('img', { name: /^خريطة: / });
  await expect(kind('الغزوات')).toBeChecked();
  await kind('الأشخاص').click();
  await expect(page.getByRole('button', { name: 'السنة ٢' })).toHaveCount(0);
  await expect(map).toHaveAccessibleName(/حلب/);
  await expect(map).not.toHaveAccessibleName(/خيبر/);
  await kind('الكل').click();
  await expect(map).toHaveAccessibleName(/خيبر.*حلب/);
  await kind('الآيات').click();
  await page.getByRole('button', { name: 'تبوك', exact: true }).click();
  await expect(page.getByRole('button', { name: /^تبوك، أنت هنا$/ })).toBeVisible();
  await page.getByRole('button', { name: /^تبوك.+الآيات/ }).click();
  await expect(page.getByRole('heading', { name: 'آيات نزلت في تبوك' })).toBeVisible();

  // Owner, 2026-12-25: the map on a place's own page opens the big map at that place.
  await open(page, `/place?name=${encodeURIComponent('تبوك')}`);
  await page.getByRole('link', { name: 'تبوك على الخريطة' }).click();
  await expect(page.getByRole('button', { name: /^تبوك.+الآيات/ })).toBeVisible();
});

// Review of PR 1988: the map kept the area it had when the kind changed, and a place's card stayed under the battle cards.
test('a picked kind frames its places the same on every way to it, and a battle found by search puts the place card away', async ({ page }) => {
  await open(page, '/atlas?year=2');
  const kind = (name: string) => page.getByRole('radio', { name, exact: true });
  const between = async (north: RegExp, south: RegExp) => {
    const [top, bottom] = await Promise.all([north, south].map(async name => (await page.getByRole('button', { name }).first().boundingBox())!.y));
    return bottom - top;
  };
  const people = () => between(/^حلب$/, /^المدينة$/);
  await kind('الأشخاص').click();
  await expect.poll(people).toBeGreaterThan(page.viewportSize()!.height / 3);
  await page.waitForTimeout(400);
  const fromBattles = await people();
  await kind('الآيات').click();
  await expect(page.getByRole('button', { name: 'حلب', exact: true })).toHaveCount(0);
  await kind('الأشخاص').click();
  await expect.poll(async () => Math.abs(await people() - fromBattles)).toBeLessThan(2);

  await page.getByRole('button', { name: 'حلب', exact: true }).click();
  const card = page.getByRole('button', { name: /^حلب.+الأشخاص/ });
  await expect(card).toBeVisible();
  await page.getByLabel('ابحث في الخريطة').fill('اليرموك');
  await page.getByRole('button', { name: 'معركة اليرموك', exact: true }).click();
  await expect(page.getByRole('button', { name: /^معركة اليرموك.+/ })).toBeVisible();
  await expect(card).toHaveCount(0);
});

test('a search on the map finds a place of any kind, and one with no point opens its page', async ({ page }) => {
  await open(page, '/atlas?year=2');
  const search = page.getByLabel('ابحث في الخريطة');
  await search.fill('داريا');
  await page.getByRole('button', { name: 'داريا', exact: true }).click();
  await expect(page.getByRole('radio', { name: 'الكل', exact: true })).toBeChecked();
  await expect(page.getByRole('button', { name: /^داريا.+الأشخاص/ })).toBeVisible();
  await search.fill('عسفان');
  await page.getByRole('link', { name: 'عسفان', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'آيات نزلت في عسفان' })).toBeVisible();
});

// Owner, 2026-12-20 (sketch /mnt/project-files/battles-map-redesign/gmaps-dark.png): a tap on the map hides the search,
// the ruler, the cards and the tab bar so the map fills the screen; the year's pill, or another tap, brings them back.
test('a tap on the map shows the map alone with its year, and the year pill brings the bars back', async ({ page }) => {
  await open(page, '/atlas?year=8');
  await expect(pickedStop(page, 'السنة ٨')).toBeVisible();
  const map = page.getByRole('img', { name: /^خريطة: / });
  const { width, height } = page.viewportSize()!;
  await untilMapListens(page, width * 0.7, height * 0.62);
  await page.mouse.click(width * 0.7, height * 0.62);
  const pill = page.getByRole('button', { name: 'السنة ٨، أظهر الأدوات' });
  await expect(pill).toBeVisible();
  await expect(map).toBeVisible();
  await pill.click();
  await expect(pill).toHaveCount(0);
  await expect(page.getByLabel('ابحث في الخريطة')).toBeVisible();
});

// Owner, 2026-12-23: a quick drag counted as a tap, so moving the map hid the bars and the next drag brought them back.
test('a quick drag moves the map and leaves the bars as they are, shown or hidden', async ({ page }) => {
  await open(page, '/atlas?year=8');
  await expect(pickedStop(page, 'السنة ٨')).toBeVisible();
  const { width, height } = page.viewportSize()!;
  const [x, y] = [width * 0.7, height * 0.62];
  const pin = page.getByRole('button', { name: /، مكة|مكة، / });
  const pill = page.getByRole('button', { name: 'السنة ٨، أظهر الأدوات' });
  const drag = async (way: 1 | -1) => {
    const before = (await pin.boundingBox())!;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 40 * way, y - 30 * way, { steps: 3 });
    await page.mouse.move(x - 90 * way, y - 60 * way, { steps: 3 });
    await page.mouse.up();
    await expect.poll(async () => (before.x - (await pin.boundingBox())!.x) * way).toBeGreaterThan(20);
    await page.waitForTimeout(600);
  };
  await untilMapListens(page, x, y);
  await drag(1);
  await expect(pill).toHaveCount(0);
  await page.mouse.click(x, y);
  await expect(pill).toBeVisible();
  await drag(-1);
  await expect(pill).toBeVisible();
});

// PR 1810's CI, 2026-12-23: on a slow run the map's own tap came long after the pin's and hid the card the pin had just opened.
test('a tap on a pin keeps the bars on a slow phone too', async ({ page }) => {
  await open(page, '/atlas?year=8');
  await page.getByRole('button', { name: /، مكة|مكة، / }).click();
  await page.evaluate(() => { const end = performance.now() + 900; while (performance.now() < end); });
  await page.waitForTimeout(800);
  await expect(page.getByRole('button', { name: /أظهر الأدوات$/ })).toHaveCount(0);
  await expect(page.getByLabel('ابحث في الخريطة')).toBeVisible();
});

test.describe('the year card', () => {
  test.use({ seed: { bookmarks: [{ id: 'view:battle-year:5', text: '', href: '', savedAt: Date.now() }] } satisfies Seed });
  test('shows the year on the map, its button under the card, and opens the battles page at that year', async ({ page }) => {
    await open(page, '/library');
    await expect(page.getByRole('img', { name: /^خريطة: .*المدينة/ })).toBeVisible();
    await page.getByRole('button', { name: 'افتح السنة ٥ في الغزوات والمعارك' }).click();
    await expect(page).toHaveURL(/\/battles\?year=5/);
    await expect(page.getByRole('heading', { name: 'السنة ٥', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'السنة ٨', exact: true })).toHaveCount(0);
  });

  test('opens the map at that year from its map', async ({ page }) => {
    await open(page, '/library');
    await page.getByRole('img', { name: /^خريطة: .*المدينة/ }).click();
    await expect(page).toHaveURL(/\/atlas\?year=5/);
    await expect(page.getByRole('button', { name: /^غزوة بني المصطلق/ })).toBeVisible();
  });

  // Its link carries the time of the press, so two presses are two addresses (docs/plans/links-stay-in-tab.md).
  test('opens the battles page once when its button is pressed twice', async ({ page }) => {
    await open(page, '/library');
    const button = page.getByRole('button', { name: 'افتح السنة ٥ في الغزوات والمعارك' });
    await button.evaluate((each: HTMLElement) => { each.click(); setTimeout(() => each.click(), 80); });
    await expect(page).toHaveURL(/\/battles\?year=5/);
    await expect(page.getByRole('heading', { name: 'السنة ٥', exact: true })).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(/\/library$/);
  });
});

// «أين كانت؟» (owner, 2026-11-23): the reader taps a place on the map; the pins name no place until answered.
test('«أين كانت؟» asks a battle\'s place on the map and names the places once answered', async ({ page }) => {
  await open(page, '/quiz/solo');
  await pickKinds(page, 'ATLAS_WHERE');
  await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();
  const pins = page.getByRole('button', { name: /^موضع [٠-٩]+$/ });
  await expect(pins.first()).toBeVisible();
  await pins.first().click();
  await page.getByRole('button', { name: 'تحقق', exact: true }).click();
  await expect(page.getByRole('button', { name: /^موضع / })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /^المصدر: .*GeoNames، رقم / }).or(page.getByText(/GeoNames/)).first()).toBeVisible();
});

// Owner, 2026-12-04: in year 5 «مكة» sat on the grey pin beside it; 2026-12-06: Mecca's square too, so a city's square
// keeps off every pin's dot as well. Names were placed by a guessed size; this measures
// each drawn name's real ink in Amiri (with its paper halo) and checks no name touches a pin, a city's square or another
// name, in every year that has places, and that every lit pin still has its name (a placer that drops names can't pass).
// It runs on the web export at the phone's width; native text shaping and other widths are not covered here.
// One test per year, so each year has its own time budget and a failure names its year.
const MAP_YEARS = phoneDb.prepare(`
  SELECT DISTINCT coalesce(
    (SELECT json_extract(y.value,'$.year') FROM json_each(i.record,'$.years') y
      WHERE json_extract(y.value,'$.disputed')=0 AND json_extract(y.value,'$.setAside')=0 LIMIT 1),
    json_extract(h.presentation,'$.heading.value'), json_extract(h.presentation,'$.context.year')
  ) AS year
  FROM history_event h LEFT JOIN event_reader i ON h.event=i.event
  WHERE h.category='battle' AND h.pin IS NOT NULL AND year IS NOT NULL ORDER BY year
`).all().map(row => Number(row.year));

test('the maps have at least one year with places', () => {
  expect(MAP_YEARS.length).toBeGreaterThan(0);
  expect(MAP_YEARS).toEqual([...new Set(BATTLES.flatMap(b => b.place && b.year ? [b.year.value] : []))].sort((a, b) => a - b));
});

for (const year of [...MAP_YEARS, 'الغزوات', 'nothing'] as const) test(`no name on the map of ${typeof year === 'string' ? year : `year ${year}`} sits on a pin, a city or another name, and every lit pin is named`, async ({ page }) => {
  if (year === 'nothing') {
    await open(page, '/atlas');
    await expect(page.getByRole('button', { name: 'خيبر', exact: true })).toBeVisible();
  } else if (year === 'الغزوات') {
    await open(page, '/atlas');
    await page.getByRole('radio', { name: year, exact: true }).click();
    await expect(page.getByRole('radio', { name: year, exact: true })).toBeChecked();
  } else {
    await open(page, `/atlas?year=${year}`);
    await expect(pickedStop(page, `السنة ${num(year)}`)).toBeVisible();
  }
  const map = page.getByRole('img', { name: /^خريطة: / });
  const { clashes, lit, covered, named } = await map.evaluate(async (frame, mark) => {
    await document.fonts.load(`${mark.pinName}px Amiri`);
    const pen = document.createElement('canvas').getContext('2d')!;
    pen.direction = 'ltr';
    const shift = (node: Element) => { const svg = node.closest('svg')!.getBoundingClientRect(); return [svg.left, svg.top]; };
    const texts = [...frame.querySelectorAll('svg text')].filter(text => text.getAttribute('stroke') === null);
    const names = texts.map(text => {
      const [dx, dy] = shift(text);
      const size = parseFloat(getComputedStyle(text).fontSize);
      const halo = parseFloat(text.previousElementSibling?.getAttribute('stroke-width') ?? '0') / 2;
      const anchor = text.getAttribute('text-anchor');
      pen.font = `${size}px Amiri`;
      pen.textAlign = anchor === 'start' ? 'left' : anchor === 'end' ? 'right' : 'center';
      const ink = pen.measureText(text.textContent ?? '');
      const x = Number(text.getAttribute('x')) + dx, y = Number(text.getAttribute('y')) + dy;
      return { name: text.textContent, size, box: [x - ink.actualBoundingBoxLeft - halo, y - ink.actualBoundingBoxAscent - halo, x + ink.actualBoundingBoxRight + halo, y + ink.actualBoundingBoxDescent + halo] };
    });
    const circles = [...frame.querySelectorAll('svg circle')].map(dot => {
      const [dx, dy] = shift(dot);
      return { x: Number(dot.getAttribute('cx')) + dx, y: Number(dot.getAttribute('cy')) + dy, r: Number(dot.getAttribute('r')), edge: dot.getAttribute('stroke-width'), glow: dot.getAttribute('fill-opacity') !== null };
    });
    const pins = circles.filter(dot => dot.edge === '2').map(dot => {
      const r = dot.r + 1;
      return { x: dot.x, y: dot.y, r };
    });
    const cities = [...frame.querySelectorAll('svg rect')].filter(square => Number(square.getAttribute('width')) === mark.city).map(square => {
      const [dx, dy] = shift(square);
      const x = Number(square.getAttribute('x')) + dx, y = Number(square.getAttribute('y')) + dy;
      return { what: 'city', box: [x, y, x + mark.city, y + mark.city] };
    });
    const marks = [...circles.map(dot => {
      const r = dot.r + (dot.edge ? Number(dot.edge) / 2 : 0);
      return { what: 'pin', box: [dot.x - r, dot.y - r, dot.x + r, dot.y + r] };
    }), ...cities];
    const under = ([left, top, right, bottom]: number[], pin: { x: number; y: number; r: number }) =>
      Math.hypot(Math.max(left - pin.x, 0, pin.x - right), Math.max(top - pin.y, 0, pin.y - bottom)) < pin.r;
    const meet = (a: number[], b: number[]) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
    return {
      clashes: [...cities.flatMap(city => pins.filter(pin => under(city.box, pin)).map(() => 'a city under a pin')), ...names.flatMap((label, i) => [
        ...marks.filter(each => meet(label.box, each.box)).map(each => `${label.name} on a ${each.what}`),
        ...names.slice(i + 1).filter(other => meet(label.box, other.box)).map(other => `${label.name} on ${other.name}`),
      ])],
      lit: circles.filter(dot => dot.r === mark.litGlow && dot.glow).length,
      covered: [...frame.querySelectorAll('[role="button"]')].filter(button => !button.parentElement!.querySelector('circle')).length,
      named: names.filter(label => label.size === mark.pinName).length,
    };
  }, MAP_MARK);
  expect(clashes, `year ${year}`).toEqual([]);
  if (year === 'nothing') return;
  expect(lit, `year ${year} lights a pin`).toBeGreaterThan(0);
  expect(named, `year ${year}: every lit pin is named, and a place under the ringed pin keeps its name alone`).toBe(lit + covered);
});

test('a graph alias finds both the place and its battle, and opens the canonical place', async ({ page }) => {
  await open(page, '/atlas');
  await page.getByLabel('ابحث في الخريطة').fill('مكة المكرمة');
  await expect(page.getByRole('button', { name: 'فتح مكة', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'مكة (مكة المكرمة)', exact: true }).click();
  await expect(page.getByRole('button', { name: /^مكة، الغزوات/ })).toBeVisible();
});

test('global place results open the canonical page with map access only where coordinates exist', async ({ page }) => {
  for (const [typed, name, label, mapped] of [['حراء', 'حراء', 'حراء، ليس على الخريطة', false], ['أم القرى', 'مكة', 'مكة، أم القرى', true]] as const) {
    await open(page, '/search');
    await page.getByLabel('ابحث في كل شيء').fill(typed);
    await page.getByRole('link', { name: label, exact: true }).click();
    await expect(page).toHaveURL(url => url.pathname === '/place' && url.searchParams.get('name') === name);
    await expect(page.getByRole('link', { name: `${name} على الخريطة` })).toHaveCount(mapped ? 1 : 0);
  }
});

test('a personal pin opens the place, and choosing a year keeps the person and only their battles', async ({ page }) => {
  await open(page, '/person-part?slug=abu-bakr-as-siddiq&part=places');
  await page.getByRole('button', { name: 'بدر', exact: true }).click();
  await expect(page).toHaveURL(url => url.pathname === '/place' && url.searchParams.get('name') === 'بدر');
  await page.goBack();
  await page.getByRole('button', { name: 'افتح الخريطة الكاملة', exact: true }).click();
  const person = page.getByRole('radio', { name: 'أماكن أبي بكر الصديق' });
  const year = page.getByRole('button', { name: 'السنة ٢', exact: true });
  const other = page.getByRole('button', { name: /حمراء الأسد/ });
  await expect(other.first()).toBeVisible();
  await year.click();
  await expect(person).toBeChecked();
  await expect(pickedStop(page, 'السنة ٢')).toBeVisible();
  await expect(other).toHaveCount(0);
  await expect(page.getByRole('button', { name: /^غزوة الأبواء/ })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'بدر', exact: true })).toBeVisible();
  await year.click();
  await expect(other.first()).toBeVisible();
  await page.getByRole('button', { name: 'السنة ٢', exact: true }).click();
  await page.getByRole('button', { name: 'غزوة بدر', exact: true }).click();
  await expect(page).toHaveURL(/\/battle\?slug=badr/);
});

// On an iPhone a person's close-in map showed an old place name stretched over everything instead of the borders (owner,
// 2027-01-01): they were one drawing of 5,573 points, 16,719 pixels wide, and a phone's picture holds 16,384.
const PHONE_PICTURE = 16384, PHONE_SCALE = 3;
test('a year on the map of one person draws no picture larger than a phone can hold', async ({ page }) => {
  await open(page, '/atlas?person=abu-bakr-as-siddiq');
  await page.getByRole('button', { name: 'السنة ٢', exact: true }).click();
  await expect(pickedStop(page, 'السنة ٢')).toBeVisible();
  const borders = page.locator('svg:has(clipPath[id^="land-"])');
  await expect(borders).toHaveCount(1);
  const sides = await page.locator('svg').evaluateAll(all => all.flatMap(one => [Number(one.getAttribute('width')), Number(one.getAttribute('height'))]));
  expect(Math.max(...sides) * PHONE_SCALE).toBeLessThan(PHONE_PICTURE);
});
