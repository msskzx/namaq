# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e/app/hadith.spec.ts >> with al-Bukhari downloaded >> a Sahih hadith lists the books al-Nawawi names, its own row marked
- Location: e2e/app/hadith.spec.ts:156:7

# Error details

```
Error: page.goto: Protocol error (Page.navigate): Cannot navigate to invalid URL
Call log:
  - navigating to "/hadith-sahih?book=bukhari&n=1", waiting until "load"

```

# Test source

```ts
  1   | import { test as base, expect, type Locator, type Page } from '@playwright/test';
  2   | 
  3   | /** What the app keeps in localStorage on the web (mobile/src/lib/deviceStorage.ts), set before the first script runs. */
  4   | export type Seed = Record<string, unknown>;
  5   | 
  6   | const DAY = 86_400_000;
  7   | 
  8   | /** A returning user: one saved ayah, one forgotten ayah and one reflection note. */
  9   | export const returningUser = (now = Date.now()): Seed => ({
  10  |   bookmarks: [{ id: 'ayah:2:255', text: 'ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ', href: '/quran/read/ayah/2/255', savedAt: now - 1000 }],
  11  |   'ayah-forgot': { '18:10': { forgot: 1, at: now - DAY } },
  12  |   'ayah-notes': { '2:255': { text: 'تأمل في الحي القيوم', at: now } },
  13  | });
  14  | 
  15  | type Fixtures = {
  16  |   /** Keys to put in localStorage before the page loads. The tour is marked seen unless `tour-seen` is set to null, and the interests asked unless `interests-asked` is. */
  17  |   seed: Seed;
  18  |   /** Uncaught errors and console errors; each test fails if any are left at the end. */
  19  |   errors: string[];
  20  |   /** Whether the end-of-test check for a button inside a button runs (on by default). */
  21  |   nested: boolean;
  22  |   noNestedButtons: void;
  23  | };
  24  | 
  25  | const IGNORED = /Download the React DevTools|favicon/;
  26  | const BUTTON = ':is(button, [role="button"])';
  27  | /** A button that sits inside another; exported for its own test. */
  28  | export const NESTED = `${BUTTON} ${BUTTON}`;
  29  | 
  30  | export const test = base.extend<Fixtures>({
  31  |   seed: [{}, { option: true }],
  32  |   errors: [async ({ page }, use) => {
  33  |     const errors: string[] = [];
  34  |     page.on('pageerror', error => errors.push(`pageerror: ${error.message}`));
  35  |     page.on('console', message => {
  36  |       if (message.type() === 'error' && !IGNORED.test(message.text())) errors.push(`console: ${message.text()}`);
  37  |     });
  38  |     await use(errors);
  39  |     expect(errors, 'errors on the page').toEqual([]);
  40  |   }, { auto: true }],
  41  |   /**
  42  |    * No button inside another button on the page a test ends on (guard proposal 20, R0055): a pressable card that holds a
  43  |    * button disables it on the web and hides it from screen readers on phones. Set `nested` to false where a test ends on
  44  |    * a page closed or gone.
  45  |    */
  46  |   nested: [true, { option: true }],
  47  |   noNestedButtons: [async ({ page, nested }, use) => {
  48  |     await use();
  49  |     if (!nested || page.isClosed()) return;
  50  |     const inner = await page.locator(NESTED).evaluateAll(found => found.map(element => element.getAttribute('aria-label') ?? element.textContent?.slice(0, 40) ?? ''));
  51  |     expect(inner, 'buttons inside another button').toEqual([]);
  52  |   }, { auto: true }],
  53  |   page: async ({ page, seed }, use) => {
  54  |     const values = { 'tour-seen': true, 'interests-asked': '1', ...seed };
  55  |     await page.addInitScript(entries => {
  56  |       if (sessionStorage.getItem('e2e-seeded')) return;
  57  |       sessionStorage.setItem('e2e-seeded', '1');
  58  |       for (const [key, value] of Object.entries(entries)) {
  59  |         if (value === null) continue;
  60  |         localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
  61  |       }
  62  |     }, values);
  63  |     await use(page);
  64  |   },
  65  | });
  66  | 
  67  | export { expect };
  68  | 
  69  | /** Opens a route and waits until the app has drawn it. */
  70  | export async function open(page: Page, path: string) {
> 71  |   await page.goto(path);
      |              ^ Error: page.goto: Protocol error (Page.navigate): Cannot navigate to invalid URL
  72  |   await expect(page.locator('#root')).not.toBeEmpty();
  73  | }
  74  | 
  75  | /** Opens the mutashabih tab, which opens on its index by surah, and its first row: the first card, among all the tab's cards. */
  76  | export async function openCards(page: Page) {
  77  |   await open(page, '/branches');
  78  |   await page.getByRole('link', { name: /^الفَاتِحَةْ ١: / }).first().click();
  79  |   await expect(page.getByLabel(/^الشجرة ١ من /)).toBeAttached();
  80  | }
  81  | 
  82  | /** A long press: hold the pointer down on the element's centre. */
  83  | export async function longPress(page: Page, target: Locator, ms = 900) {
  84  |   // The mushaf page measures its lines and draws again once, so the target is looked up afresh for the press.
  85  |   const box = await expect.poll(() => target.boundingBox()).not.toBeNull().then(() => target.boundingBox());
  86  |   if (!box) throw new Error('long press target is not on screen');
  87  |   await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  88  |   await page.mouse.down();
  89  |   await page.waitForTimeout(ms);
  90  |   await page.mouse.up();
  91  | }
  92  | 
  93  | /** A finger held on `from` until it lifts, then moved in small steps to `to` (a point on the page), held there `ms`, and let go. */
  94  | export async function drag(page: Page, from: Locator, to: { x: number; y: number }, ms = 200) {
  95  |   const box = (await from.boundingBox())!;
  96  |   const touch = await page.context().newCDPSession(page);
  97  |   const at = (type: 'touchStart' | 'touchMove' | 'touchEnd', x: number, y: number) =>
  98  |     touch.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  99  |   const start = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  100 |   await at('touchStart', start.x, start.y);
  101 |   await page.waitForTimeout(400);
  102 |   for (let step = 1; step <= 12; step++) {
  103 |     await at('touchMove', start.x + ((to.x - start.x) * step) / 12, start.y + ((to.y - start.y) * step) / 12);
  104 |     await page.waitForTimeout(16);
  105 |   }
  106 |   await page.waitForTimeout(ms);
  107 |   await at('touchEnd', to.x, to.y);
  108 |   await touch.detach();
  109 | }
  110 | 
  111 | /**
  112 |  * A sideways swipe on the screen's pager (mobile/src/ui/Pager.tsx), let go `pages` pages on (negative for back, a fraction
  113 |  * for a finger lifted mid-page). A finger's drag does not scroll on the web, so the swipe sets the pager's scroll where the
  114 |  * finger would leave it; the pager is mirrored for Arabic, so the next page is the larger scrollLeft. A sheet's pager comes
  115 |  * after the page's in the document, so the last shown one is the one on top, and the finger waits for a slide in flight
  116 |  * (a tab tap) to land.
  117 |  */
  118 | export async function swipePager(page: Page, pages: number) {
  119 |   const pager = await page.waitForFunction(() => {
  120 |     const shown = [...document.querySelectorAll('div')].filter(div => getComputedStyle(div).scrollSnapType.startsWith('x')
  121 |       && div.scrollWidth > div.clientWidth * 1.5 && div.clientWidth > 0 && !div.closest('[aria-hidden="true"]')).pop();
  122 |     return shown && shown.scrollLeft % shown.clientWidth === 0 ? shown : null;
  123 |   });
  124 |   await pager.evaluate((div, by) => { (div as HTMLElement).scrollLeft += by * (div as HTMLElement).clientWidth; }, pages);
  125 | }
  126 | 
  127 | /** The middle of an element, to drag something onto it. */
  128 | export const middle = async (target: Locator) => {
  129 |   const box = (await target.boundingBox())!;
  130 |   return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  131 | };
  132 | 
  133 | /**
  134 |  * The indices of a locator's matches that sit wholly inside the screen's width. The tree and compare pagers keep their
  135 |  * neighbouring cards drawn beside the screen, so a page holds their buttons too.
  136 |  */
  137 | export async function onScreen(page: Page, target: Locator): Promise<number[]> {
  138 |   const width = page.viewportSize()!.width;
  139 |   const shown: number[] = [];
  140 |   for (let i = 0; i < await target.count(); i++) {
  141 |     const box = await target.nth(i).boundingBox();
  142 |     if (box && box.x >= 0 && box.x + box.width <= width) shown.push(i);
  143 |   }
  144 |   return shown;
  145 | }
  146 | 
  147 | /** The tab bar at the bottom (mobile/src/ui/TabBar.tsx). */
  148 | export const tab = (page: Page, name: 'القرآن' | 'الحديث' | 'الرئيسية' | 'التراجم' | 'الاختبارات') => page.getByRole('tab', { name, exact: true });
  149 | 
  150 | /**
  151 |  * Reciting hides the mushaf's top bar and the tab bar, whichever way it began (guard proposal 18; Reader.tsx hides them in
  152 |  * one place). A hidden bar slides off the screen, so its buttons leave the viewport.
  153 |  */
  154 | export async function reciteBarsHidden(page: Page) {
  155 |   await expect(page.getByRole('button', { name: 'أظهر الآية التالية' })).toBeVisible();
  156 |   await expect(page.getByRole('button', { name: 'فهرس السور والبحث' })).not.toBeInViewport();
  157 |   await expect(tab(page, 'القرآن')).not.toBeInViewport();
  158 | }
  159 | 
  160 | /** What the app keeps under a localStorage key, parsed. */
  161 | export const stored = <T = unknown>(page: Page, key: string) =>
  162 |   page.evaluate(k => { const value = localStorage.getItem(k); return value === null ? null : JSON.parse(value); }, key) as Promise<T | null>;
  163 | 
  164 | /** The mushaf page the reader is on (mobile/src/components/Reader.tsx keeps it in `reader-place`). */
  165 | export const readerPage = async (page: Page) => (await stored<{ page: number }>(page, 'reader-place'))?.page ?? null;
  166 | 
  167 | /**
  168 |  * A link that shows an ayah pushes the mushaf at it in the tab you are in (docs/plans/links-stay-in-tab.md): the address names
  169 |  * the ayah, and the pushed reader's index marks «أنت هنا» on the last row that starts on or before `onPage`.
  170 |  */
  171 | export const mushafAt = async (page: Page, key: string, onPage: number) => {
```