import { expect, longPress, menuTab, open, mushafAt, readerPage, stored, swipePager, tab, tapOutside, test } from './fixtures';
import type { Page } from '@playwright/test';
import { surahName as S } from '../../shared/quran/surahNames';

// The reader's long-press menu on every ayah view (owner, 2026-11-22; /mnt/project-files/ayah-page/agreed.md part 4):
// the same buttons as the mushaf's, with the mushaf first and the ayah's page first of the tools (owner, 2026-11-28).
// The ayah page's own card, not a neighbour ayah's page the pager keeps drawn beside it (its opening card can hold «مَا» too).
const firstWord = (page: Page) => page.locator('div')
  .filter({ has: page.getByRole('heading', { name: `${S(93)} ٣`, exact: true }) })
  .filter({ has: page.getByText('مَا', { exact: true }) }).last()
  .getByText('مَا', { exact: true }).first();

test.describe('a long press on an ayah off the mushaf', () => {
  test('on the ayah page, opens the reader\'s menu: its sheets, its marks, and the mushaf at the ayah', async ({ page }) => {
    await open(page, '/ayah?key=93:3');
    // The ayah's first word, in the card above its row of buttons (each word is its own run).
    const ayah = firstWord(page);
    await longPress(page, ayah);
    await expect(menuTab(page, 'التفسير')).toBeVisible();
    await expect(tab(page, 'القرآن')).not.toBeInViewport();
    // On its own page, the menu does not offer the page again.
    await expect(page.getByRole('button', { name: 'صفحة الآية', exact: true })).toHaveCount(0);
    await page.getByRole('button', { name: 'احفظ: الآية أو ما أضاءته' }).filter({ visible: true }).last().click();
    await page.getByRole('toolbar', { name: 'ما تحفظه' }).getByRole('button', { name: 'احفظ الآية' }).click();
    await expect.poll(async () => (await stored<{ id: string }[]>(page, 'bookmarks'))?.some(item => item.id === 'ayah:93:3')).toBe(true);
    await expect(menuTab(page, 'التفسير')).toHaveCount(0);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await longPress(page, ayah);
    await menuTab(page, 'التفسير').click();
    await expect(page.getByRole('link', { name: 'اقرأ في الكتاب' })).toHaveCount(1);
  });

  test('finds the pressed word the mushaf\'s way, and offers its i\'rab, meaning and places', async ({ page }) => {
    await open(page, '/ayah?key=43:79');
    await longPress(page, page.getByText('مُبۡرِمُونَ', { exact: true }).first());
    await expect(page.getByRole('button', { name: 'نسيت: الآية أو ما أضاءته' })).toBeVisible();
    await expect(menuTab(page, 'المواضع')).toBeVisible();
    const roots = await page.getByText('[برم]').count();
    await menuTab(page, 'المعنى').click();
    await expect(page.getByText('[برم]')).toHaveCount(roots + 1);
  });

  test('a press beside the words, not on one, offers no word', async ({ page }) => {
    await open(page, '/ayah?key=43:79');
    const word = page.getByText('مُبۡرِمُونَ', { exact: true }).first().locator('xpath=..');
    await expect.poll(() => word.boundingBox()).not.toBeNull();
    const piece = (await word.boundingBox())!;
    await page.mouse.move(piece.x - 24, piece.y + piece.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(900);
    await page.mouse.up();
    await expect(menuTab(page, 'التفسير')).toBeVisible();
    await expect(page.getByRole('toolbar', { name: /^الآية ٧٩ من/ }).getByRole('button', { name: 'نسيت الآية' })).toBeVisible();
  });

  test('opens the mushaf at the ayah from the menu', async ({ page }) => {
    await open(page, '/ayah?key=93:3');
    await longPress(page, firstWord(page));
    await page.getByRole('button', { name: 'في المصحف', exact: true }).last().click();
    await mushafAt(page, '93:3', 596);
  });

  test('on a view of several ayat (an oath), asks which ayah, and acts on the one picked', async ({ page }) => {
    await open(page, '/oath-part?part=tawhid');
    // The first oath's ayat (al-Saffat 1-3), in the card under its place.
    const card = page.getByText(`${S(37)} ١–٣`, { exact: true }).first();
    const box = (await card.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height + 45);
    await page.mouse.down();
    await page.waitForTimeout(900);
    await page.mouse.up();
    await page.getByRole('radio', { name: 'الآية ٣' }).click();
    // The page moves again for the ayah picked, so it stays above the sheet.
    const sheet = page.getByRole('button', { name: 'كبّر الورقة' });
    const picked = page.getByText('ذِكۡرًا', { exact: true }).locator('xpath=self::*[not(ancestor::*[contains(@style, "opacity: 0")])]').first();
    await expect.poll(async () => { const word = (await picked.boundingBox())!; return (await sheet.boundingBox())!.y - word.y - word.height; }).toBeGreaterThan(0);
    await page.getByRole('button', { name: 'احفظ الآية' }).click();
    await expect.poll(async () => (await stored<{ id: string }[]>(page, 'bookmarks'))?.map(item => item.id)).toContain('ayah:37:3');
  });

  test('on a view of several ayat (an oath), a held word is found in its own ayah, as in the mushaf', async ({ page }) => {
    await open(page, '/oath-part?part=tawhid');
    const word = page.getByText('ذِكۡرًا', { exact: true }).locator('xpath=self::*[not(ancestor::*[contains(@style, "opacity: 0")])]').first();
    await expect(word).toBeVisible();
    await longPress(page, word);
    await expect(page.getByRole('button', { name: 'نسيت: الآية أو ما أضاءته' })).toBeVisible();
    await expect(page.getByRole('radio', { name: 'الآية ٣' })).toBeChecked();
  });

  test('on a view of several ayat (an oath), a drag selects words, as in the mushaf', async ({ page }) => {
    await open(page, '/oath-part?part=tawhid');
    const word = page.getByText('ذِكۡرًا', { exact: true }).locator('xpath=self::*[not(ancestor::*[contains(@style, "opacity: 0")])]').first();
    await expect(word).toBeVisible();
    const from = (await word.boundingBox())!;
    const to = await page.evaluate(() => [...document.querySelectorAll('div,span')].find(node => !node.children.length && node.textContent?.trim().endsWith('لِيَٰتِ'))!.getBoundingClientRect().toJSON() as DOMRect);
    const start = { x: from.x + from.width / 2, y: from.y + from.height / 2 };
    const end = { x: to.x + to.width / 2, y: to.y + to.height / 2 };
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.waitForTimeout(900);
    for (let step = 1; step <= 10; step++) {
      await page.mouse.move(start.x + ((end.x - start.x) * step) / 10, start.y + ((end.y - start.y) * step) / 10);
      await page.waitForTimeout(20);
    }
    await page.mouse.up();
    await expect(page.getByRole('button', { name: /^مواضع «[^»]+ [^»]+»/ })).toBeVisible();
  });

  test('the pressed ayah and word turn yellow while the menu is open, as in the mushaf (owner, 2026-12-03)', async ({ page }) => {
    await open(page, '/ayah?key=93:3');
    const cardEnd = async () => (await page.getByRole('button', { name: 'نسيت الآية', exact: true }).first().boundingBox())!.y;
    const banded = async (tone: string) => page.locator('div').evaluateAll((nodes, [rgb, end]) => nodes.filter(node => getComputedStyle(node).backgroundColor === rgb
      && node.getBoundingClientRect().bottom <= end).length, [tone, await cardEnd()] as const);
    const held = { ayah: 'rgb(246, 220, 154)', word: 'rgb(230, 177, 62)' };
    expect(await banded(held.ayah)).toBe(0);
    expect(await banded(held.word)).toBe(0);
    await longPress(page, firstWord(page));
    await expect(menuTab(page, 'التفسير')).toBeVisible();
    await expect.poll(() => banded(held.ayah)).toBeGreaterThan(0);
    await expect.poll(() => banded(held.word)).toBeGreaterThan(0);
    await tapOutside(page);
    await expect.poll(() => banded(held.ayah)).toBe(0);
    await expect.poll(() => banded(held.word)).toBe(0);
  });

  test('holding a word and dragging selects words, as in the mushaf: they turn yellow and the menu acts on them (owner, 2026-12-03)', async ({ page }) => {
    await open(page, '/ayah?key=93:3');
    const first = firstWord(page);
    const box = (await expect.poll(() => first.boundingBox()).not.toBeNull().then(() => first.boundingBox()))!;
    const start = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.waitForTimeout(900);
    for (let step = 1; step <= 10; step++) {
      await page.mouse.move(start.x - (box.width * 5 * step) / 10, start.y);
      await page.waitForTimeout(20);
    }
    await page.mouse.up();
    const places = page.getByRole('button', { name: /^مواضع «[^»]+ [^»]+»/ });
    await expect(places).toBeVisible();
    await page.getByRole('button', { name: 'نسيت: الآية أو ما أضاءته' }).click();
    await page.getByRole('button', { name: /^نسيت «/ }).click();
    await expect.poll(async () => Object.keys((await stored<Record<string, unknown>>(page, 'ayah-forgot')) ?? {}).filter(key => key.startsWith('93:3:')).length).toBeGreaterThan(1);
  });

  test('a drag that comes back to the first word leaves that word selected, and «نسيت» still offers it', async ({ page }) => {
    await open(page, '/ayah?key=93:3');
    const first = firstWord(page);
    const box = (await expect.poll(() => first.boundingBox()).not.toBeNull().then(() => first.boundingBox()))!;
    const start = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.waitForTimeout(900);
    for (const step of [2, 4, 6, 8, 10, 8, 6, 4, 2, 0]) {
      await page.mouse.move(start.x - (box.width * 5 * step) / 10, start.y);
      await page.waitForTimeout(30);
    }
    await page.mouse.up();
    await page.getByRole('button', { name: 'نسيت: الآية أو ما أضاءته' }).click();
    await expect(page.getByRole('button', { name: /^نسيت «[^ »]+»$/ })).toBeVisible();
  });

  test('«استمع» plays the ayah where you are, with the same listening bar as the mushaf', async ({ page }) => {
    const silence = await import('node:fs').then(fs => fs.readFileSync('mobile/assets/silence.mp3'));
    await page.route(/\.mp3($|\?)/, route => route.fulfill({ body: silence, contentType: 'audio/mpeg' }));
    await open(page, '/ayah?key=93:3');
    await longPress(page, firstWord(page));
    await page.getByRole('button', { name: 'استمع من هذه الآية' }).click();
    const bar = page.getByRole('toolbar', { name: 'الاستماع' });
    await expect(bar).toBeVisible();
    await expect(page).toHaveURL(/\/ayah\?key=93(%3A|:)3/);
    await bar.getByRole('button', { name: 'التكرار والقارئ' }).click();
    await expect(page.getByRole('button', { name: 'القارئ والتنزيل' })).toBeVisible();
    await tapOutside(page);
    await page.getByRole('button', { name: 'أوقف الاستماع' }).click();
    await expect(bar).toBeHidden();
  });

  test('«استمع» off the mushaf leaves the mushaf on your page, with a way back to the ayah being read', async ({ page }) => {
    await page.addInitScript(() => {
      if (sessionStorage.getItem('place-seeded')) return;
      sessionStorage.setItem('place-seeded', '1');
      localStorage.setItem('reader-place', JSON.stringify({ page: 300, position: null }));
      localStorage.setItem('memorize-page', '485');
      localStorage.setItem('listen-plan', JSON.stringify({ eachAyah: 1, rangeTimes: 0, pause: 'none', speed: 1 }));
    });
    const silence = await import('node:fs').then(fs => fs.readFileSync('mobile/assets/silence.mp3'));
    await page.route(/\.mp3($|\?)/, route => route.fulfill({ body: silence, contentType: 'audio/mpeg' }));
    await open(page, '/ayah?key=93:3');
    await longPress(page, firstWord(page));
    await page.getByRole('button', { name: 'استمع من هذه الآية' }).click();
    await page.getByRole('tab', { name: 'القرآن' }).click();
    await page.getByRole('link', { name: 'المصحف', exact: true }).click();
    const recited = page.getByRole('button', { name: /^عُد إلى الآية التي تُتلى/ });
    await expect(recited).toBeVisible();
    await expect.poll(() => readerPage(page)).toBe(300);
    await expect(page.getByRole('toolbar', { name: 'الاستماع' })).toHaveCount(1);
    // Going to the ayah being read is a look elsewhere: the memorizing place stays (review of #2136).
    await page.mouse.click(220, 500);
    await page.getByRole('tab', { name: 'الرئيسية' }).click();
    await page.getByRole('button', { name: /^تابع الحفظ، / }).click();
    await expect.poll(() => readerPage(page)).toBe(485);
    await recited.click();
    await expect.poll(() => readerPage(page)).not.toBe(485);
    expect(await stored<number>(page, 'memorize-page')).toBe(485);
    await page.mouse.click(220, 500);
    await page.getByRole('tab', { name: 'الرئيسية' }).click();
    await page.getByRole('button', { name: /^تابع الحفظ، / }).click();
    await expect.poll(() => readerPage(page)).toBe(485);
    await page.getByRole('toolbar', { name: 'الاستماع' }).getByRole('button', { name: 'التكرار والقارئ' }).click();
    await page.getByRole('button', { name: /^من: / }).click();
    await page.getByLabel('سورة البداية').selectOption('112');
    await page.getByRole('button', { name: 'استمع إلى المقطع' }).click();
    await expect.poll(() => readerPage(page)).toBe(604);
    expect(await stored<number>(page, 'memorize-page')).toBe(485);
  });

  // One sheet for the ayah's sections (owner, 2026-12-03): a strip of the menu's sections switches in place, and the word
  // picked in the i'rab stays picked in the meanings.
  test('the sheet switches between sections in place, keeping the picked word, by tab or by a sideways drag', async ({ page }) => {
    await open(page, '/ayah?key=43:79');
    await longPress(page, page.getByText('مُبۡرِمُونَ', { exact: true }).first());
    await menuTab(page, 'الإعراب').click();
    const strip = page.getByRole('tablist').filter({ has: page.getByRole('tab', { name: 'المعنى', exact: true }) });
    await expect(strip.getByRole('tab', { name: 'الإعراب', exact: true })).toHaveAttribute('aria-selected', 'true');
    const chips = page.getByRole('tablist', { name: 'كلمات الآية' }).last();
    await expect(chips.getByRole('tab', { name: 'مُبۡرِمُونَ', exact: true })).toHaveAttribute('aria-selected', 'true');
    await strip.getByRole('tab', { name: 'المعنى', exact: true }).click();
    await expect(chips.getByRole('tab', { name: 'مُبۡرِمُونَ', exact: true })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByText(/^المفردات للراغب، \[برم\]$/).last()).toBeVisible();
    // A sideways swipe on the sheet (the next section in RTL) moves on as a tap on the strip does, and comes back.
    await expect(page.getByText(/^المفردات للراغب، \[برم\]$/).last()).toBeInViewport({ ratio: 1 });
    await swipePager(page, 0.6);
    await expect(strip.getByRole('tab', { name: 'الإعراب', exact: true })).toHaveAttribute('aria-selected', 'true');
    await swipePager(page, -2);
    await expect(strip.getByRole('tab', { name: 'الموضوعات', exact: true })).toHaveAttribute('aria-selected', 'true');
  });

  // Owner, 2026-12-30: a long ayah's words filled the sheet and hid the answer; they slide in one row now.
  test('a long ayah\'s words slide in one row, with the picked word in the middle and its answer in view', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('reader-place', JSON.stringify({ page: 42, position: null })));
    await open(page, '/read');
    await longPress(page, page.locator('div,span').filter({ hasText: /^وَسِعَ$/ }).last());
    await menuTab(page, 'المواضع').click();
    const chips = page.getByRole('tablist', { name: 'كلمات الآية' }).last();
    const picked = chips.getByRole('tab', { selected: true });
    const offCentre = async () => {
      const box = (await picked.boundingBox())!;
      return Math.abs(box.x + box.width / 2 - page.viewportSize()!.width / 2);
    };
    await expect(picked).toHaveText('وَسِعَ');
    await expect.poll(offCentre).toBeLessThan(2);
    await expect(page.getByText(/^ترد في القرآن/).last()).toBeInViewport({ ratio: 1 });
    await chips.getByRole('tab').filter({ hasText: /^بِمَا$/ }).last().click();
    await expect(picked).toHaveText('بِمَا');
    await expect.poll(offCentre).toBeLessThan(2);
  });
});

// Owner, 2026-12-20: a tap on a card's part that has no tap of its own opens what its «افتح» opens; ayah words keep only
// their long press.
test('on the ayah page, a held word opens its menu and stays, and a short tap on the ayah opens the mushaf at it', async ({ page }) => {
  await open(page, '/ayah?key=93:3');
  await longPress(page, firstWord(page));
  await expect(menuTab(page, 'التفسير')).toBeVisible();
  await expect(page).toHaveURL(/\/ayah\?key=93(%3A|:)3/);
  await tapOutside(page);
  await expect(menuTab(page, 'التفسير')).toHaveCount(0);
  await firstWord(page).click();
  await expect(page).toHaveURL(/\/mushaf\?at=93(%3A|:)3/);
});

test('on an ayah\'s words, a tap on a book\'s words on a word opens the word\'s page, and the section is saved', async ({ page }) => {
  await open(page, '/ayah-part?key=43:79&part=words');
  const words = page.getByRole('button', { name: /^(غريب القرآن لابن قتيبة|المفردات للراغب)/ }).first();
  const section = page.getByTestId('feed-card').filter({ has: words }).first().locator('xpath=..');
  await section.getByRole('button', { name: /^احفظ/ }).click();
  await expect.poll(async () => (await stored<{ id: string }[]>(page, 'bookmarks'))?.length).toBe(1);
  await words.click();
  await expect(page).toHaveURL(/\/word\?ids=/);
});

test('on a Forty hadith\'s page, a tap on al-Bukhari\'s words opens the hadith in his book', async ({ page }) => {
  await open(page, '/hadith-forty?n=1');
  await page.getByRole('tab', { name: 'البخاري ١', exact: true }).click();
  await page.getByRole('button', { name: /^١ - / }).first().click();
  await expect(page).toHaveURL(/\/hadith-sahih\?/);
});
