import { drag, expect, innerHeight, longPress, middle, mushafAt, onScreen, open, openTool, readerPage, reciteBarsHidden, returningUser, stored, tab, test, type Seed, wheelToEnd } from './fixtures';
import type { Locator, Page } from '@playwright/test';
import { surahName as S } from '../../shared/quran/surahNames';
import { num } from '../../shared/quran/arabicNumber';
import * as adhan from 'adhan';
import { DEFAULT_PRAYER_SETTINGS, prayerDay, type Adhan } from '../../shared/prayer';
import { ABOUT_INTRO, ATTRIBUTIONS_INTRO } from '../../shared/infoPages';
import { PRIVACY } from '../../shared/privacy';
import { HADITH_TERMS } from '../../shared/hadith/bayquniyya';
import generated from '../../shared/data/quran/compareCards';
import corpus from '../../shared/quran/quranText/corpus';
import { dailyPair } from '../../shared/dailyPick';
import { compareMatrixOnly } from '../../shared/quran/compareViews';
import type { StoredCards } from '../../shared/quran/compareCards';
import { BATTLES } from '../../shared/history';
import { BOOKS } from '../../shared/books';
import { CARD_CAP_SHARE, listStart } from '../../shared/homeFeed';
import { sadiQuotesWhole, singleAyahPassages, tafsirSadiOf } from '../../shared/quran/tafsirSadiData';
import { FEED_QUIZ_NAMES } from '../../shared/quiz/feedQuiz';
import { openContent } from '../phoneContent';

test.beforeAll(async () => { await openContent(); });

const turnPage = async (page: Page) => {
  const { width, height } = page.viewportSize()!;
  const cdp = await page.context().newCDPSession(page);
  const at = (type: 'touchStart' | 'touchMove', x: number) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [{ x, y: height / 2 }] });
  await at('touchStart', width * 0.2);
  for (let step = 1; step <= 12; step++) await at('touchMove', width * (0.2 + step * 0.05));
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
};

test.describe('a new user', () => {

  test('the reading card opens the mushaf where it was left', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('reader-place', JSON.stringify({ page: 300, position: null })));
    await open(page, '/');
    await page.getByRole('button', { name: new RegExp(`^افتح المصحف حيث توقفت، سورة ${S(18)}`) }).click();
    await expect(page).toHaveURL(/\/read/);
    expect(await readerPage(page)).toBe(300);
  });

  // Owner, 2026-11-23: a tap on the reading card's page opens the mushaf there too, and «افتح» stays.
  test('a tap on the reading card\'s page opens the mushaf where it was left', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('reader-place', JSON.stringify({ page: 300, position: null })));
    await open(page, '/');
    await expect(page.getByRole('button', { name: new RegExp(`^افتح المصحف حيث توقفت، سورة ${S(18)}`) })).toBeVisible();
    await page.getByRole('button', { name: 'الصفحة ٣٠٠ من المصحف', exact: true }).click();
    await expect(page).toHaveURL(/\/read/);
    expect(await readerPage(page)).toBe(300);
  });

  // Owner, 2026-12-30: the card's title opens the mushaf too, not the Quran page.
  test('a tap on the reading card\'s title opens the mushaf where it was left', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('reader-place', JSON.stringify({ page: 300, position: null })));
    await open(page, '/');
    await page.getByRole('button', { name: 'تابع القراءة في المصحف', exact: true }).click();
    await expect(page).toHaveURL(/\/read/);
    expect(await readerPage(page)).toBe(300);
  });

  // Owner, 2026-12-28 (screenshot): back from reading, the card showed the new page at the old page's widths and cut its words.
  test('the reading card shows whole lines after the reader moves to another page', async ({ page }) => {
    await page.addInitScript(() => { if (!localStorage.getItem('reader-place')) localStorage.setItem('reader-place', JSON.stringify({ page: 1, position: null })); });
    await open(page, '/');
    const card = (at: number) => page.getByRole('button', { name: `الصفحة ${num(at)} من المصحف`, exact: true });
    await expect(card(1)).toBeVisible();
    await tab(page, 'القرآن').click();
    await page.evaluate(() => localStorage.setItem('reader-place', JSON.stringify({ page: 559, position: null })));
    await tab(page, 'الرئيسية').click();
    await expect(card(559)).toBeVisible();
    const { width } = page.viewportSize()!;
    const edges = () => card(559).evaluate(element => {
      const words = [...element.querySelectorAll('*')].filter(word => !word.children.length && word.textContent?.trim()).map(word => word.getBoundingClientRect());
      return { words: words.length, left: Math.min(...words.map(word => word.left)), right: Math.max(...words.map(word => word.right)) };
    });
    await expect.poll(async () => (await edges()).words).toBeGreaterThan(20);
    await expect.poll(async () => (await edges()).left).toBeGreaterThanOrEqual(15);
    await expect.poll(async () => (await edges()).right).toBeLessThanOrEqual(width - 15);
  });

  // The فاصلة wins over the page last open (owner, 2026-11-17).
  test('the reading card opens the mushaf at the فاصلة when one is set', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('reader-place', JSON.stringify({ page: 300, position: null }));
      localStorage.setItem('reading-fasila', JSON.stringify({ quran: { key: '2:6', page: 3 } }));
    });
    await open(page, '/');
    await page.getByRole('button', { name: new RegExp(`^افتح المصحف عند فاصلتك، سورة ${S(2)}`) }).click();
    await expect(page).toHaveURL(/\/read/);
    await expect.poll(() => readerPage(page)).toBe(3);
  });

  // Owner, 2026-12-29: he reads in one surah and memorizes in another, two or three times a day.
  test('«تابع الحفظ» opens the memorizing page, follows the pages turned there, and leaves the reading place', async ({ page }) => {
    await page.addInitScript(() => {
      if (localStorage.getItem('reader-place')) return;
      localStorage.setItem('reader-place', JSON.stringify({ page: 574, position: null }));
      localStorage.setItem('memorize-page', '485');
    });
    await open(page, '/');
    await page.getByRole('button', { name: /^تابع الحفظ، .*٤٨٥$/ }).click();
    await expect(page).toHaveURL(/\/read/);
    await expect.poll(() => readerPage(page)).toBe(485);
    await turnPage(page);
    await expect.poll(() => readerPage(page)).toBe(486);
    const recite = page.getByRole('button', { name: 'تسميع: أخفِ الآيات وأظهرها واحدة واحدة' });
    await expect(async () => {
      if (!await recite.evaluate(el => el.getBoundingClientRect().top >= 0)) await page.mouse.click(220, 500);
      await recite.click({ timeout: 1500 });
    }).toPass({ timeout: 15_000 });
    await page.getByRole('button', { name: 'أزل موضع الحفظ' }).click();
    await page.getByRole('button', { name: 'أعِد موضع الحفظ كما كان' }).click();
    await expect(page.getByRole('button', { name: 'أزل موضع الحفظ' })).toBeVisible();
    await open(page, '/');
    await expect(page.getByRole('button', { name: /^تابع الحفظ، .*٤٨٦$/ })).toBeVisible();
    await page.getByRole('button', { name: 'الصفحة ٥٧٤ من المصحف', exact: true }).click();
    await expect.poll(() => readerPage(page)).toBe(574);
    await turnPage(page);
    await expect.poll(() => readerPage(page)).toBe(575);
    await open(page, '/');
    await expect(page.getByRole('button', { name: /^تابع الحفظ، .*٤٨٦$/ })).toBeVisible();
    await expect(page.getByRole('button', { name: 'الصفحة ٥٧٥ من المصحف', exact: true })).toBeVisible();
  });

  test.describe('with the mutashabih picked', () => {
    test.use({ seed: { interests: '["mutashabih"]', 'interests-surprise': '0' } });

    test('the pair card is the compare card and opens the compare tab', async ({ page }) => {
      await open(page, '/');
      await expect(page.getByRole('button', { name: 'التحريك، القراءة' }).first()).toBeAttached();
      await page.getByRole('button', { name: 'افتحها في المقارنة' }).first().click();
      await expect(page).toHaveURL(/\/compare/);
    });

    // Owner, 2026-12-06 (أ): the pair card's own view tools sit in a strip inside the card; under it only what opens, saves or
    // shares it. Owner, 2026-12-23: «الشجرة» used to open a sheet with two choices; it switches to the tree at once, and
    // «المتشابهات» is a button of its own under the card.
    test('the pair card\'s «الشجرة» switches to the tree at one tap, and «المتشابهات» under it opens the mutashabihat', async ({ page }) => {
      // The feed's pairs change by the day, and a pair outside any tree, or one shown only as a matrix, has no tree. On some
      // days the first such pair is the tenth (2026-12-19), too far down to reach in time, so the test fixes the first day from
      // today whose own pair has one, read from the app's daily pick.
      await page.clock.setFixedTime(new Date(dayWithTree() * 86_400_000 + 12 * 3_600_000));
      await open(page, '/');
      const post = page.getByRole('button', { name: 'افتحها في المقارنة', exact: true })
        .locator('xpath=ancestor::div[.//*[@role="toolbar"][@aria-label="أدوات البطاقة"]][1]')
        .filter({ has: page.getByRole('button', { name: 'افتح في متشابهات القرآن', exact: true }) })
        .filter({ has: page.getByRole('toolbar', { name: 'أدوات البطاقة' }).getByRole('button', { name: /^عرض (الشجرة|المصفوفة)$/ }) }).first();
      const strip = post.getByRole('toolbar', { name: 'أدوات البطاقة' });
      const tree = strip.getByRole('button', { name: 'عرض الشجرة', exact: true });
      const matrix = strip.getByRole('button', { name: 'عرض المصفوفة', exact: true });
      await page.mouse.move(195, 500);
      await expect(async () => {
        if (!await tree.count()) await page.mouse.wheel(0, 3000);
        expect(await tree.count(), 'no pair in the feed can show its tree').toBeGreaterThan(0);
      }).toPass({ timeout: 20_000 });
      await tree.scrollIntoViewIfNeeded();
      for (const name of ['التحريك، القراءة', 'الآيات المحيطة']) await expect(strip.getByRole('button', { name, exact: true })).toHaveCount(1);
      await expect(post.getByRole('button', { name: 'اقرأ في المصحف', exact: true })).toHaveCount(0);
      await tree.click();
      await matrix.click();
      await expect(tree).toBeVisible();
      const opens = post.getByRole('button', { name: 'افتح في متشابهات القرآن', exact: true });
      await expect(opens).toHaveCount(1);
      await expect(strip.getByRole('button', { name: 'افتح في متشابهات القرآن', exact: true })).toHaveCount(0);
      await opens.click();
      await expect(page).toHaveURL(/\/branches/);
    });

    // Owner, 2026-11-19: no box inside a feed card, and the buttons sit in the row under the card, not in it.
    test('the tree quiz card holds no box, its question buttons in a strip inside it and the rest under it, before and after the answer', async ({ page }) => {
      await open(page, '/');
      const head = page.getByRole('heading', { name: 'أكمل المتشابهات', exact: true }).first();
      await expect(head).toBeAttached({ timeout: 20_000 });
      await head.scrollIntoViewIfNeeded();
      const post = head.locator('xpath=ancestor::div[.//*[@data-testid="feed-card"]][1]');
      const card = post.getByTestId('feed-card');
      // The row under the card: where the share button (on every card) sits.
      const row = post.locator('xpath=.//*[@aria-label="شارك البطاقة"]/..');
      const boxes = () => card.evaluate(root => [...root.querySelectorAll('*')].filter(el => {
        if (el.closest('[role="button"], button, input, textarea')) return false;
        const style = getComputedStyle(el);
        const sides = ['Top', 'Right', 'Bottom', 'Left'].every(side => parseFloat(style.getPropertyValue(`border-${side.toLowerCase()}-width`)) > 0);
        return sides && parseFloat(style.borderTopLeftRadius) >= 10;
      }).length);
      expect(await boxes()).toBe(0);
      // The question's own buttons, «تلميح» and «تحقق», are a strip at the foot of the card; the row keeps the card's
      // general ones (owner, 2026-12-05, option ب).
      const strip = card.getByRole('toolbar', { name: 'أدوات السؤال' });
      await expect(strip.getByRole('button', { name: /^تلميح/ })).toHaveCount(1);
      await expect(row.getByRole('button', { name: /^(تلميح|تحقق)/ })).toHaveCount(0);
      // With nothing typed the half reads «أظهر الجواب» and shows the answer (owner, 2026-11-21; named 2026-12-13, option ب).
      await expect(strip.getByRole('button', { name: 'تحقق', exact: true })).toHaveCount(0);
      await strip.getByRole('button', { name: 'أظهر الجواب', exact: true }).click();
      // Answered, the matrix draws no frame of its own, and its buttons join the same row.
      await expect(row.getByRole('button', { name: 'الآيات المحيطة' })).toHaveCount(1);
      await expect(card.getByRole('button', { name: 'الآيات المحيطة' })).toHaveCount(0);
      expect(await boxes()).toBe(0);
      // Owner, 2026-12-05: answered, the row had two shares and a second open drawn as a link out of the app. The card's
      // own open and share stand for the matrix's.
      await expect(row.getByRole('button', { name: /^(شارك البطاقة|شارك)$/ })).toHaveCount(1);
      await expect(row.getByRole('button', { name: /^افتح/ })).toHaveCount(1);
    });

    // Owner, 2026-12-26: an answered card grew tall with a scroll of its own, and the finger could not pass it to the next post.
    test('a question card on home never scrolls inside itself, before or after the answer', async ({ page }) => {
      await open(page, '/');
      for (const name of ['قارن الموضعين', 'أكمل المتشابهات']) {
        const head = page.getByRole('heading', { name, exact: true }).first();
        await expect(head).toBeAttached({ timeout: 20_000 });
        await head.scrollIntoViewIfNeeded();
        const card = head.locator('xpath=ancestor::div[.//*[@data-testid="feed-card"]][1]').getByTestId('feed-card');
        const scrolls = () => card.evaluate(root => [...root.querySelectorAll('*')].filter(el => /auto|scroll/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 1).length);
        await expect(card.getByRole('button', { name: 'أظهر الجواب', exact: true })).toBeVisible();
        expect(await scrolls()).toBe(0);
        await card.getByRole('button', { name: 'أظهر الجواب', exact: true }).click();
        await expect(card.getByText('بدون إجابة', { exact: true })).toHaveCount(1);
        await expect(card.getByText('كتبتَ')).toHaveCount(0);
        await expect.poll(scrolls).toBe(0);
      }
    });

    test.describe('the mutashabih cards', () => {
      test.use({ seed: { interests: '["mutashabih"]', 'interests-surprise': '0' } });

      // The day picks the feed's trees, and on some days the first ones are trees the owner keeps as their matrix only, with no
      // tree button. A reader scrolls on to the next tree card, so the test does too, until one can show its tree.
      async function treeCardThatShowsTree(page: Page): Promise<Locator> {
        const opens = page.getByRole('button', { name: 'افتح الشجرة في متشابهات القرآن' });
        await expect(opens.first()).toBeAttached();
        await page.mouse.move(195, 500);
        let found: Locator | undefined;
        await expect(async () => {
          for (let i = 0; i < await opens.count() && !found; i++) {
            const post = opens.nth(i).locator('xpath=ancestor::div[.//*[@aria-label="افتح متشابهات القرآن"]][1]');
            if (await post.getByRole('button', { name: 'عرض الشجرة' }).count()) found = post;
          }
          if (!found) await page.mouse.wheel(0, 3000);
          expect(found, 'no tree card in the feed can show its tree').toBeDefined();
        }).toPass({ timeout: 20_000 });
        return found!;
      }

      test('the tree card is the branches tree with one tree, and opens it on the branches tab', async ({ page }) => {
        await open(page, '/');
        const post = await treeCardThatShowsTree(page);
        const head = post.getByRole('heading', { name: 'من متشابهات القرآن', exact: true });
        await head.scrollIntoViewIfNeeded();
        // Each ayah's band inside the card names its surah (owner, 2026-12-23); the row's open button (the card's one way
        // there) opens the branches tab on that same tree.
        const place = (await post.getByRole('button', { name: /^قراءة / }).first().getAttribute('aria-label'))!;
        const surah = place.match(/^قراءة ([^٠-٩]+)/)![1].trim();
        await post.getByRole('button', { name: 'افتح الشجرة في متشابهات القرآن' }).click();
        await expect(page).toHaveURL(/\/branches/);
        await expect(page.getByLabel(/^الشجرة \S+ من /)).toBeAttached();
        // It opens as its matrix there too; its own button shows the tree, whose boxes name the surahs. The pager keeps its
        // neighbours drawn beside the screen, so the button pressed is the one on screen.
        const buttons = page.getByRole('button', { name: 'عرض الشجرة' });
        await expect.poll(async () => (await onScreen(page, buttons)).length).toBeGreaterThan(0);
        await buttons.nth((await onScreen(page, buttons))[0]).click();
        await expect(page.getByRole('button', { name: `سورة ${surah}` }).first()).toBeAttached();
      });

      test('no tree draws tabs: every box names its ayah inside, at the normal size', async ({ page }) => {
        // docs/records/R0042: tabs came back on a path that skipped the rule, and iOS shrank their labels to a speck. Since 2026-11-16
        // (owner) no tree has tabs at all.
        await open(page, '/');
        const post = await treeCardThatShowsTree(page);
        // A tree card opens as its matrix; its own button shows the tree, drawn once it comes near the screen.
        await post.scrollIntoViewIfNeeded();
        // Tools that change the card sit in its strip, inside the card; under it only open, save, share and «more» (AGENTS.md).
        const tools = post.getByRole('toolbar', { name: 'أدوات البطاقة' });
        await expect(tools.getByRole('button', { name: 'عرض الشجرة' })).toHaveCount(1);
        await expect(post.getByRole('button', { name: 'الآيات المحيطة' })).toHaveCount(1);
        await expect(tools.getByRole('button', { name: 'الآيات المحيطة' })).toHaveCount(1);
        // «قارن» left the card (owner, 2026-12-18): it opened another page beside «افتح»; the mutashabih page keeps it.
        await expect(post.getByRole('button', { name: 'في المقارنة' })).toHaveCount(0);
        await post.getByRole('button', { name: 'عرض الشجرة' }).click();
        await expect(post.getByRole('button', { name: 'عرض المصفوفة' })).toBeVisible();
        await expect(page.getByTestId('node-tab')).toHaveCount(0);
      });
    });

    test('the feed has no tools or «more» button, and loads the next trees as the page nears its end', async ({ page }) => {
      await open(page, '/');
      const trees = page.getByRole('button', { name: 'افتح الشجرة في متشابهات القرآن' });
      await expect(trees.first()).toBeAttached();
      for (const name of ['مواقيت الصلاة', 'المزيد للتأمل', 'افتح المحفوظات']) await expect(page.getByRole('button', { name, exact: true })).toHaveCount(0);
      await page.mouse.move(195, 500);
      const first = await trees.count();
      await expect(async () => {
        await page.mouse.wheel(0, 3000);
        expect(await trees.count()).toBeGreaterThan(first);
      }).toPass({ timeout: 20_000 });
    });
  });

  // A save only joins the pool the feed is drawn from; no card is put into the feed for it (owner, 2026-12-18).
  test('an ayah saved in the mushaf adds no card to the feed of this visit, and the cards on screen stay where they were', async ({ page }) => {
    await open(page, '/');
    const saved = page.getByRole('heading', { name: 'من المحفوظات', exact: true });
    const height = page.viewportSize()!.height;
    const onScreenHeads = async () => (await page.getByRole('heading').evaluateAll((heads, bottom) => heads.flatMap(head => {
      const box = head.getBoundingClientRect();
      return box.bottom > -bottom && box.top < 2 * bottom ? [`${head.textContent}@${Math.round(box.top)}`] : [];
    }), height));
    // A wheel sent before the feed has drawn is lost, and on a busy machine (CI, #1699) one can land after the first
    // measure: scroll only once «ابدأ القراءة» has drawn its mushaf page, then measure once two reads half a second apart agree.
    await expect(page.getByText('ٱلۡحَمۡدُ', { exact: true }).first()).toBeVisible();
    // Home shows its mushaf card first and draws the feed once the rest of the content is read (docs/startup.md).
    await expect(page.getByRole('button', { name: 'احفظ البطاقة' }).first()).toBeAttached();
    const settledHeads = async () => {
      let last: string[] = [];
      await expect.poll(async () => {
        const now = await onScreenHeads();
        const same = now.length > 0 && now.join('|') === last.join('|');
        last = now;
        return same;
      }, { intervals: [500] }).toBe(true);
      return last;
    };
    const top = await settledHeads();
    await page.mouse.move(220, 500);
    await page.mouse.wheel(0, 1200);
    await expect.poll(onScreenHeads).not.toEqual(top);
    const before = await settledHeads();
    await expect(saved).toHaveCount(0);
    await page.getByRole('tab', { name: 'القرآن', exact: true }).click();
    await page.getByRole('link', { name: 'المصحف', exact: true }).click();
    const hamd = page.getByText('ٱلۡحَمۡدُ', { exact: true }).locator('xpath=self::*[not(ancestor::*[@aria-hidden="true"])]').first();
    await expect(async () => {
      await longPress(page, hamd);
      await expect(page.getByRole('toolbar')).toBeVisible({ timeout: 1500 });
    }).toPass({ timeout: 15_000 });
    await page.getByRole('button', { name: 'احفظ: الآية أو ما أضاءته', exact: true }).click();
    await page.getByRole('button', { name: 'احفظ الآية', exact: true }).click();
    await page.goBack();
    await page.getByRole('tab', { name: 'الرئيسية', exact: true }).click();
    expect(await settledHeads()).toEqual(before);
    await page.mouse.wheel(0, 3000);
    await expect(saved).toHaveCount(0);
  });

  test('counts a card as seen only once the reader rests on it', async ({ page }) => {
    await open(page, '/');
    const cards = page.getByRole('button', { name: 'احفظ البطاقة' });
    const shown = () => page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('feed-shown') ?? '{}')).length);
    await expect.poll(() => cards.count()).toBeGreaterThan(2);
    expect(await shown()).toBe(0);
    const { width, height } = page.viewportSize()!;
    await page.mouse.move(width / 2, height / 2);
    await expect(async () => {
      await page.mouse.wheel(0, height / 2);
      await expect.poll(shown, { timeout: 2000 }).toBeGreaterThan(0);
    }).toPass();
    expect(await shown()).toBeLessThan(await cards.count());
  });

  // Owner, 2026-12-24: the six main sections as two rows of cards, which one icon beside «لك» folds away for good.
  test('the section cards and the tools open their pages', async ({ page }) => {
    await open(page, '/');
    for (const [name, url] of [['القرآن', /\/quran$/], ['الحديث', /\/hadith$/], ['التراجم', /\/tarajim$/], ['المشاهد', /\/scenes$/], ['الاختبارات', /\/quizzes$/]] as const) {
      await page.getByRole('link', { name, exact: true }).filter({ visible: true }).click();
      await expect(page).toHaveURL(url);
      await tab(page, 'الرئيسية').click();
    }
    await openTool(page, 'المكتبة');
    await expect(page).toHaveURL(/\/books$/);
    for (const [name, url] of [['الأذكار', /\/utilities$/], ['مدونتي', /\/library$/], ['القبلة والصلاة', /\/utilities$/]] as const) {
      await page.getByRole('button', { name: 'رجوع' }).filter({ visible: true }).click();
      await page.getByRole('link', { name, exact: true }).filter({ visible: true }).click();
      await expect(page).toHaveURL(url);
    }
    await expect(page.getByRole('radio', { name: 'القبلة والصلاة' })).toBeChecked();
  });

  test('the section cards stay folded after a reload, and the same icon brings them back', async ({ page }) => {
    await open(page, '/');
    await page.getByRole('button', { name: 'أخفِ الأقسام' }).click();
    await page.reload();
    const show = page.getByRole('button', { name: 'أظهر الأقسام' });
    await expect(show).toBeVisible();
    await expect(page.getByRole('link', { name: 'الأدوات', exact: true })).toHaveCount(0);
    await show.click();
    await expect(page.getByRole('link', { name: 'الأدوات', exact: true })).toBeVisible();
  });

  test('the reading card names the juz of its own page, and today\'s juz is a cell that opens the mushaf', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('reader-place', JSON.stringify({ page: 300, position: null })));
    await open(page, '/');
    // The juz and the page on the head's second line beside the surah (owner, 2026-11-22).
    await expect(page.getByText(/، الجزء ١٥، ص ٣٠٠\n/).first()).toBeVisible();
    const juz = page.getByRole('button', { name: /^اقرأ الجزءا?ن? .*، جزء اليوم$/ });
    await juz.scrollIntoViewIfNeeded();
    await juz.click();
    await expect(page).toHaveURL(/\/read/);
    // The stored place starts at page 300, no juz's first page: wait for the juz's page.
    await expect.poll(() => readerPage(page)).not.toBe(300);
  });

  // Owner, 2026-12-30: «قرأته» gives way to «تمّ», a press on it takes that back, and the juz leaves on the next visit.
  test('marking today\'s juz read shows it is done, can be undone, and hides the juz on the next visit', async ({ page }) => {
    await open(page, '/');
    const juz = page.getByRole('button', { name: /، جزء اليوم$/ });
    const mark = page.getByRole('button', { name: 'قرأته', exact: true });
    const done = page.getByRole('button', { name: /^تمّ، اضغط للتراجع/ });
    await mark.click();
    await expect(mark).toHaveCount(0);
    await done.click();
    await expect(done).toHaveCount(0);
    await mark.click();
    await expect(done).toBeVisible();
    await expect(juz).toBeVisible();
    const { width, height } = (await done.boundingBox())!;
    expect(Math.min(width, height)).toBeGreaterThanOrEqual(44);
    await page.reload();
    await expect(page.getByText('ابدأ القراءة في المصحف').first()).toBeVisible();
    await expect(juz).toHaveCount(0);
  });

  // Owner, 2026-12-24: the chips follow the app's sections, so the scenes have their own. The books card stays outside
  // the interests' rounds.
  test.describe('with the scenes and tafsir picked', () => {
    test.use({ seed: { interests: '["scenes","tafsir"]', 'interests-surprise': '0' } });

    test('the scenes chip shows scenes alone', async ({ page }) => {
      await open(page, '/');
      await page.getByRole('radio', { name: 'المشاهد', exact: true }).click();
      const heads = page.getByRole('button', { name: /^افتح (المشاهد|مشهد )/ }).filter({ visible: true });
      await expect(heads.first()).toBeVisible();
      await expect(page.getByRole('button', { name: /^افتح (المتشابهات|المقارنة|التفسير)/ }).filter({ visible: true })).toHaveCount(0);
    });

    test('the name on a scene opens the section, the drawing under it opens the scene', async ({ page }) => {
      await open(page, '/');
      await page.getByRole('radio', { name: 'المشاهد', exact: true }).click();
      await page.getByRole('button', { name: 'افتح المشاهد' }).filter({ visible: true }).first().click();
      await expect(page).toHaveURL(/\/scenes$/);
      await page.goBack();
      await page.getByRole('link', { name: /^افتح مشهد/ }).filter({ visible: true }).first().click();
      await expect(page).toHaveURL(/\/scene/);
      await expect(page).not.toHaveURL(/\/scenes$/);
    });

    test('a scene from «مشاهد» and a few books with their authors come up in the feed', async ({ page }) => {
      await open(page, '/');
      await page.mouse.move(380, 500);
      const scene = page.getByRole('button', { name: 'افتح المشاهد' }).first();
      const books = page.getByRole('button', { name: 'افتح المكتبة' }).first();
      await expect(async () => {
        await page.mouse.wheel(0, 3000);
        await expect(scene).toBeAttached({ timeout: 1000 });
        await expect(books).toBeAttached({ timeout: 1000 });
      }).toPass({ timeout: 30_000 });
      // The card turns to other books each day, so the book looked for is one it shows now.
      const shelf = books.locator('xpath=following::*[@role="link"][position()<=3]');
      const titles = await shelf.evaluateAll(links => links.map(link => link.getAttribute('aria-label')));
      expect(titles).toHaveLength(3);
      const book = BOOKS.find(each => titles.includes(each.title))!;
      const cover = shelf.nth(titles.indexOf(book.title));
      await expect(cover).toContainText(book.by.split(' (')[0]);
      await cover.click();
      await expect(page).toHaveURL(/\/book/);
    });
  });

  // Owner, 2026-12-18: every card stays within its cap. The battles card drew the whole sira map in a tall box, so the
  // cap cut it at Mecca and hid the battles under it (owner's phone, 2026-12-19).
  test.describe('with the sira picked', () => {
    test.use({ seed: { interests: '["sira"]', 'interests-surprise': '0' } });

    // The battle's page keeps its narrations behind doors, so the card opens the narration it shows.
    test('the card of a narration opens that narration', async ({ page }) => {
      await open(page, '/');
      await page.mouse.move(380, 500);
      const more = page.getByRole('button', { name: 'افتح الرواية', exact: true }).first();
      await expect(async () => {
        await page.mouse.wheel(0, 1500);
        await expect(more).toBeAttached({ timeout: 1000 });
      }).toPass({ timeout: 30_000 });
      await more.scrollIntoViewIfNeeded();
      const card = more.locator('xpath=ancestor::div[.//*[@data-testid="feed-card"]][1]');
      const words = (await card.innerText()).replace(/\s+/g, ' ');
      await more.click();
      await expect(page).toHaveURL(/battle-report\?slug=[\w-]+&n=\d+$/);
      const [, slug, n] = page.url().match(/slug=([\w-]+)&n=(\d+)/)!;
      const told = BATTLES.find(battle => battle.slug === slug)!.moments[Number(n) - 1];
      const opening = told.quote.split(/\s+/).slice(0, 4).join(' ');
      expect(words).toContain(opening);
      await expect(page.getByRole('button', { name: `خيارات المشهد ${num(Number(n))}`, exact: true })).toBeVisible();
      await expect(page.getByText(opening).filter({ visible: true }).first()).toBeVisible();
    });

    test('the battles card fits its cap and shows its first battle', async ({ page }) => {
      await open(page, '/');
      await page.mouse.move(380, 500);
      const head = page.getByRole('heading', { name: 'من الغزوات والمعارك', exact: true }).first();
      await expect(async () => {
        await page.mouse.wheel(0, 1500);
        await expect(head).toBeAttached({ timeout: 1000 });
      }).toPass({ timeout: 30_000 });
      const card = head.locator('xpath=ancestor::div[.//*[@data-testid="feed-card"]][1]').getByTestId('feed-card');
      await card.scrollIntoViewIfNeeded();
      expect(await innerHeight(card)).toBeLessThanOrEqual(Math.round(page.viewportSize()!.height * CARD_CAP_SHARE));
      const row = card.getByRole('link', { name: /^افتح / }).first();
      // A long account may fade out at the cap, as in every card (the year 21, on 2027-01-01), so the battle's name is what must be whole.
      const name = row.getByText((await row.getAttribute('aria-label'))!.replace(/^افتح /, ''), { exact: true }).first();
      const [box, nameBox] = [(await card.boundingBox())!, (await name.boundingBox())!];
      expect(nameBox.y + nameBox.height).toBeLessThanOrEqual(box.y + box.height);
    });
  });

  test.describe('with hadith picked', () => {
    test.use({ seed: { interests: '["hadith"]', 'interests-surprise': '0' } });

    // A card that is there to read opens what its «افتح» opens from anywhere on it (owner, 2026-12-04, Apple HIG).
    test('a tap anywhere on a Forty card opens the hadith', async ({ page }) => {
      // The feed's cards change by the day, and on some days no Forty card is near the top, so the test fixes a day that has one.
      await page.clock.setFixedTime(new Date('2026-12-26T12:00:00Z'));
      await open(page, '/');
      await page.mouse.move(380, 500);
      const head = page.getByRole('heading', { name: 'من الأربعين النووية', exact: true }).first();
      await expect(async () => {
        await page.mouse.wheel(0, 1500);
        await expect(head).toBeAttached({ timeout: 1000 });
      }).toPass({ timeout: 30_000 });
      const card = head.locator('xpath=ancestor::div[.//*[@data-testid="feed-card"]][1]').getByTestId('feed-card');
      await card.scrollIntoViewIfNeeded();
      await expect(card).toHaveRole('button');
      // Its words are its name, so VoiceOver reads the hadith (WCAG 1.3.1); a label would hide them.
      const words = (await card.innerText()).trim().split(/\s+/).slice(0, 4).join(' ');
      await expect(card).toHaveAccessibleName(new RegExp(`^${words.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));
      await card.click();
      await expect(page).toHaveURL(/\/hadith-forty/);
    });
  });

  test.describe('with hadith picked, a read-only card', () => {
    test.use({ seed: { interests: '["hadith"]', 'interests-surprise': '0' } });

    // Owner, 2026-12-16: cards whose only way on was «افتح» did nothing when tapped. A read-only card opens
    // what its «افتح» opens from anywhere on it, and «افتح» stays under it.
    test('a tap on a «تخريج الحديث» card opens the hadith', async ({ page }) => {
      await open(page, '/');
      await page.mouse.move(380, 500);
      const head = page.getByRole('heading', { name: 'تخريج الحديث', exact: true }).first();
      await expect(async () => {
        await page.mouse.wheel(0, 1500);
        await expect(head).toBeAttached({ timeout: 1000 });
      }).toPass({ timeout: 30_000 });
      const post = head.locator('xpath=ancestor::div[.//*[@data-testid="feed-card"]][1]');
      const card = post.getByTestId('feed-card');
      await card.scrollIntoViewIfNeeded();
      await expect(card).toHaveRole('button');
      await expect(post.getByRole('button', { name: /^افتح / }).first()).toBeAttached();
      await card.click();
      await expect(page).toHaveURL(/\/hadith-forty/);
    });
  });

  test.describe('with the ayah books picked', () => {
    test.use({ seed: { interests: '["tafsir","qiraat","irab","balagha"]', 'interests-surprise': '0' } });

    // Where the ayah is the subject, «افتح» opens the ayah's page at the card's section (owner, 2026-11-22).
    test('the feed has small ayah cards from the tafsir, balagha, i\'rab and readings, each opening the ayah\'s page at its section', async ({ page }) => {
      await open(page, '/');
      await page.mouse.move(380, 500);
      const cards = [
        ['من تفسير السعدي', 'التفسير كاملًا', 'التفسير'],
        ['من البلاغة', 'البلاغة كاملة', 'البلاغة'],
        ['من الإعراب', 'إعراب الآية', 'الإعراب'],
        ['من القراءات', 'القراءات كاملة', 'القراءات'],
      ] as const;
      for (const [title, button, section] of cards) {
        const head = page.getByRole('heading', { name: title, exact: true }).first();
        await expect(async () => {
          await page.mouse.move(380, 500);
          await page.mouse.wheel(0, 3000);
          await expect(head).toBeAttached({ timeout: 1000 });
        }).toPass({ timeout: 30_000 });
        // The row's open button is the card's one control for it (owner, 2026-11-20).
        await page.getByRole('button', { name: `افتح صفحة الآية، ${button}`, exact: true }).first().click();
        await expect(page.getByRole('heading', { name: section, exact: true }).filter({ visible: true })).toBeInViewport();
        await page.getByRole('button', { name: 'رجوع', exact: true }).filter({ visible: true }).click();
        await expect(head).toBeAttached();
      }
    });
  });

  test('the Friday hadith leaves no seen mark, so its kitab in Muslim still gets a turn', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-12-25T12:00:00Z') });
    await open(page, '/');
    const head = page.getByRole('heading', { name: 'فضل سورة الكهف', exact: true }).first();
    await expect(async () => {
      await page.mouse.move(380, 500);
      await page.mouse.wheel(0, 600);
      await expect(head).toBeInViewport({ timeout: 500 });
    }).toPass({ timeout: 30_000 });
    await head.evaluate(node => node.scrollIntoView({ block: 'start' }));
    const stored = (key: string) => page.evaluate(name => Object.keys(JSON.parse(localStorage.getItem(name) ?? '{}')), key);
    await expect.poll(() => stored('feed-shown')).toContain('virtue');
    expect(await stored('feed-seen')).not.toContain('muslim:809');
  });

  test.describe('with the tafsir picked', () => {
    test.use({ seed: { interests: '["tafsir","hifz"]', 'interests-surprise': '0' } });

    // Owner, 2026-12-06 (أ): the ayah shows once. When al-Sa'di quotes it whole his words stand alone; when he quotes only parts,
    // the named ayah alone (no neighbouring mushaf lines) sits above them. The feed's tafsir card is picked by the day, so the
    // test fixes the day and first checks the card is the one it means.
    for (const whole of [true, false]) {
      test(`the tafsir card shows the ayah once, ${whole ? 'in al-Sa\'di\'s whole quote' : 'alone above his words'}`, async ({ page }) => {
        const { day, ayah } = dayWithTafsir(whole);
        await page.clock.setFixedTime(new Date(day * 86_400_000 + 12 * 3_600_000));
        await open(page, '/');
        const head = page.getByRole('heading', { name: 'من تفسير السعدي', exact: true }).first();
        await expect(async () => {
          await page.mouse.move(380, 500);
          await page.mouse.wheel(0, 2000);
          await expect(head).toBeAttached({ timeout: 1000 });
        }).toPass({ timeout: 30_000 });
        const plain = (text: string) => text.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '').replace(/ٱ/g, 'ا');
        const card = head.locator('xpath=ancestor::div[.//*[@data-testid="feed-card"]][1]').getByTestId('feed-card');
        // The place is named once, in the band inside the card (owner, 2026-12-23).
        await expect.poll(async () => plain((await card.getByRole('heading').first().textContent()) ?? '')).toBe(plain(ayah));
        await expect(head.locator('xpath=following-sibling::*[1]')).toHaveCount(0);
        // Our mushaf's Uthmani text writes the wasla alef; al-Sa'di's quotes never do.
        if (whole) {
          await expect(card).toHaveText(/اقرأ\s*﴿/);
          await expect(card).not.toContainText('ٱ');
        } else {
          await expect(card).toContainText('ٱ');
          await expect(card).not.toHaveText(/اقرأ\s*﴿/);
        }
      });
    }

    test('a card\'s buttons sit on the right, open first, the «⋯» of «ليس من اهتماماتي» alone on the left, and its source line opens a sheet', async ({ page }) => {
      // Owner, 2026-11-20 (sketch reference-place/every-card-2-dark.png): like an Instagram post.
      await open(page, '/');
      const head = page.getByRole('heading', { name: 'من تفسير السعدي', exact: true }).first();
      await expect(async () => {
        await page.mouse.move(380, 500);
        await page.mouse.wheel(0, 2000);
        await expect(head).toBeAttached({ timeout: 1000 });
      }).toPass({ timeout: 30_000 });
      const card = head.locator('xpath=ancestor::div[.//*[starts-with(@aria-label, "المصدر: ")]][1]');
      await card.scrollIntoViewIfNeeded();
      // Cards above may still settle their height (a long one stops at two thirds of the screen), so every button is
      // measured at one moment.
      await expect(async () => {
        const buttons = await card.evaluate(node => [...node.querySelectorAll('[role="button"]')].map(button => {
          const { x, y, width } = button.getBoundingClientRect();
          return { name: button.getAttribute('aria-label'), x, y, width };
        }));
        const named = (name: string) => buttons.find(button => button.name === name)!;
        const opens = named('افتح صفحة الآية، التفسير كاملًا');
        const save = named('احفظ البطاقة');
        const more = named('خيارات البطاقة');
        // The row's buttons, right to left: the open button first, the «⋯» alone at the far left.
        const row = buttons.filter(button => Math.abs(button.y - save.y) < 4).sort((a, b) => b.x - a.x);
        expect(row[0].x).toBe(opens.x);
        expect(row.at(-1)!.x).toBe(more.x);
        expect(save.x).toBeGreaterThan(more.x);
        // Apart from the group: more room before it than a button's width.
        expect(row.at(-2)!.x - more.x).toBeGreaterThan(2 * more.width);
        expect(named('المصدر: تيسير الكريم الرحمن للسعدي').y).toBeGreaterThan(save.y);
      }).toPass({ timeout: 10_000 });
      // The «⋯» opens the menu that holds «ليس من اهتماماتي».
      await card.getByRole('button', { name: 'خيارات البطاقة' }).click();
      await expect(page.getByRole('button', { name: /ليس من اهتماماتي$/ })).toBeVisible();
      await page.mouse.click(195, 60);
      await expect(page.getByRole('button', { name: /ليس من اهتماماتي$/ })).toHaveCount(0);
      const line = card.getByRole('button', { name: 'المصدر: تيسير الكريم الرحمن للسعدي' });
      await line.click();
      await expect(page.getByRole('heading', { name: 'المصادر', exact: true })).toBeVisible();
      await expect(page.getByRole('link', { name: /^في التطبيق، ص [٠-٩]+/ }).last()).toBeVisible();
      // The Quran's own cards have a line too: the mushaf at the ayah.
      await expect(page.getByRole('button', { name: /^المصدر: سورة / }).first()).toBeAttached({ timeout: 20_000 });
    });
  });

  test.describe('with a prayer near', () => {
    const cairo = { name: 'القاهرة', lat: 30.0444, lng: 31.2357 };
    test.use({ seed: { 'prayer-place': JSON.stringify(cairo) } });

    test('the prayer card comes into the feed with the time left, the five times and the qibla', async ({ page }) => {
      // Ten minutes before today's asr in Cairo, worked out as the app works it out.
      const asr = prayerDay(adhan as unknown as Adhan, cairo, new Date(), DEFAULT_PRAYER_SETTINGS).asr;
      await page.clock.setFixedTime(new Date(asr.getTime() - 10 * 60_000));
      await open(page, '/');
      await expect(page.getByRole('heading', { name: 'العصر بعد ١٠ دقائق', exact: true })).toBeAttached();
      for (const prayer of ['الفجر', 'الظهر', 'المغرب', 'العشاء']) await expect(page.getByLabel(new RegExp(`^${prayer} `)).first()).toBeAttached();
      await page.getByRole('button', { name: 'القبلة' }).last().click();
      await expect(page.getByRole('radio', { name: 'القبلة والصلاة' })).toBeChecked();
    });

    test('far from a prayer there is no prayer card', async ({ page }) => {
      const asr = prayerDay(adhan as unknown as Adhan, cairo, new Date(), DEFAULT_PRAYER_SETTINGS).asr;
      await page.clock.setFixedTime(new Date(asr.getTime() - 90 * 60_000));
      await open(page, '/');
      await expect(page.getByRole('button', { name: 'احفظ البطاقة' }).first()).toBeAttached();
      await expect(page.getByRole('heading', { name: /^العصر / })).toHaveCount(0);
    });
  });

  test.describe('with only the questions picked', () => {
    const kinds: (keyof typeof FEED_QUIZ_NAMES)[] = ['SURAH', 'BRANCHES', 'RECITE', 'COMPARE', 'OPENINGS', 'MEANING', 'TAFSIR', 'BALAGHA', 'TERM', 'IRAB', 'QIRAAT', 'TUHFA_COMPLETE', 'TUHFA_NEXT', 'TUHFA_RULE',
      'TARAJIM_NASAB', 'TARAJIM_VIRTUE', 'TARAJIM_TIE', 'TARAJIM_LIFE', 'SIRA', 'HADITH_NARRATOR', 'HADITH_COMPLETE'];
    test.use({ seed: { interests: JSON.stringify(kinds), 'interests-surprise': '0' } });

    test('the feed asks a question of every quiz kind in turn', async ({ page }) => {
      test.setTimeout(180_000);
      await open(page, '/');
      const waiting = new Set(kinds.map(kind => FEED_QUIZ_NAMES[kind]));
      while (waiting.size) {
        const before = waiting.size;
        await expect.poll(async () => {
          await wheelToEnd(page);
          for (const name of await page.getByRole('heading').allTextContents()) waiting.delete(name);
          return waiting.size;
        }, { message: `still to come: ${[...waiting].join('، ')}`, timeout: 60_000 }).toBeLessThan(before);
      }
    });
  });

  test.describe('with the hifz picked', () => {
    test.use({ seed: { interests: '["hifz"]', 'interests-surprise': '0' } });

    test('a «which surah» card shows the ayah number and marks the surah picked', async ({ page }) => {
      // The hifz questions take turns, so «في أي سورة؟» is among the first three.
      await open(page, '/');
      await expect(page.getByRole('heading', { name: 'في أي سورة؟', exact: true }).first()).toBeAttached({ timeout: 20_000 });
      const card = page.getByRole('heading', { name: 'في أي سورة؟', exact: true }).first().locator('xpath=ancestor::div[.//*[@aria-label="تحقق" or @aria-label="أظهر الجواب" or starts-with(@aria-label, "افتح ")]][1]');
      await card.scrollIntoViewIfNeeded();
      await expect(card.getByText(/[٠-٩]+$/).first()).toBeAttached();
      const openAnswer = card.getByRole('button', { name: /^افتح (ما يشرح الجواب|الجواب كاملًا)$/ });
      // Unanswered, no «افتح»: «تحقق» answers (owner, 2026-11-22).
      const choice = card.getByRole('button').filter({ hasText: /\S/, hasNot: page.getByRole('heading') }).first();
      await expect(openAnswer).toHaveCount(0);
      // A tap selects, and only «تحقق» answers (owner, 2026-11-21).
      await choice.click();
      await expect(choice).toBeEnabled();
      await expect(openAnswer).toHaveCount(0);
      await card.getByRole('button', { name: 'تحقق', exact: true }).click();
      await expect(choice).toBeDisabled();
      // Answered, «افتح» opens the ayah in the reader, never the quizzes page (owner, 2026-11-22). A wrong pick may add an
      // ayah that the card has no room for; then the whole answer opens first, with that button in it (owner, 2026-12-26).
      await expect(openAnswer).toHaveCount(1);
      const long = await openAnswer.getAttribute('aria-label') === 'افتح الجواب كاملًا';
      await openAnswer.click();
      if (long) await page.getByRole('button', { name: 'افتح ما يشرح الجواب' }).filter({ visible: true }).last().click();
      await expect(page).toHaveURL(/\/mushaf\?at=/);
    });
  });

  test.describe('with the hifz picked, at «رتّب السور»', () => {
    test.use({ seed: { interests: '["hifz"]', 'interests-surprise': '0' } });

    // The quiz page lifts a surah at once (owner, 2026-12-15); in the feed a finger that swipes over the card is the page's
    // scroll, so only a short hold lifts a surah. (A finger's swipe does not scroll on the web: here it just moves nothing.)
    test('a quick swipe across the order card moves no surah, and a hold drags one', async ({ page }) => {
      await open(page, '/');
      const heading = page.getByRole('heading', { name: 'رتّب السور', exact: true }).first();
      await page.mouse.move(195, 500);
      await expect(async () => {
        if (!(await heading.count())) await page.mouse.wheel(0, 2000);
        await expect(heading).toBeAttached({ timeout: 1000 });
      }).toPass({ timeout: 40_000 });
      const card = heading.locator('xpath=ancestor::div[.//*[@aria-label="تحقق"]][1]');
      const rows = card.getByLabel(/^[٠-٩]+، /).and(page.locator(':not([aria-hidden="true"] *)'));
      await rows.first().scrollIntoViewIfNeeded();
      const names = () => rows.evaluateAll(all => all.map(row => ({ y: row.getBoundingClientRect().y, name: row.getAttribute('aria-label')!.split('، ')[1] })).sort((a, b) => a.y - b.y).map(row => row.name));
      const before = await names();
      const box = (await rows.first().boundingBox())!;
      const touch = await page.context().newCDPSession(page);
      const at = (type: 'touchStart' | 'touchMove' | 'touchEnd', y: number) =>
        touch.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: box.x + box.width / 2, y }] });
      const y = box.y + box.height / 2;
      // The finger lands already moving (sent with the first move), as a busy page's slow round trips would read as a hold.
      await Promise.all([at('touchStart', y), at('touchMove', y + 20)]);
      for (let step = 2; step <= 10; step++) await at('touchMove', y + step * 15);
      await at('touchEnd', y + 150);
      await touch.detach();
      await page.waitForTimeout(500);
      expect(await names()).toEqual(before);
      const named = (name: string) => rows.and(page.locator(`[aria-label$="، ${name}"]`));
      await drag(page, named(before[0]), await middle(named(before.at(-1)!)));
      await expect.poll(names).not.toEqual(before);
      expect((await names()).at(-1)).toBe(before[0]);
    });
  });

  test.describe('with the nasab question picked', () => {
    test.use({ seed: { interests: '["TARAJIM_NASAB"]', 'interests-surprise': '0' } });

    // Owner, 2026-12-26: a long answer opens in a page of its own, and back returns to the answered card.
    test('a long answer stops at the card and opens whole in its own page', async ({ page }) => {
      await open(page, '/');
      const head = page.getByRole('heading', { name: 'أين يلتقي النسبان؟', exact: true }).first();
      await expect(head).toBeAttached({ timeout: 20_000 });
      await head.scrollIntoViewIfNeeded();
      const post = head.locator('xpath=ancestor::div[.//*[@data-testid="feed-card"]][1]');
      const card = post.getByTestId('feed-card');
      await card.locator('[role="button"][aria-selected="false"]').first().click();
      await card.getByRole('button', { name: 'تحقق', exact: true }).click();
      const whole = post.getByRole('button', { name: 'افتح الجواب كاملًا' });
      await whole.evaluate(button => button.scrollIntoView({ block: 'center' }));
      const short = (await card.boundingBox())!.height;
      await whole.click();
      await expect(page).toHaveURL(/\/quiz-answer\?/);
      const opened = page.getByTestId('feed-card').filter({ visible: true }).last();
      await expect.poll(async () => (await opened.boundingBox())!.height).toBeGreaterThan(short);
      await page.goBack();
      await expect(whole).toBeVisible();
      await expect(whole).toBeInViewport();
    });
  });

  test.describe('with the laqab picked', () => {
    test.use({ seed: { interests: '["laqab","TARAJIM_LAQAB"]', 'interests-surprise': '0' } });

    // Every card shares (owner, 2026-11-22): the question as it stands, answered here, as one picture.
    test('an answered question card shares as a picture', async ({ page }) => {
      await open(page, '/');
      const head = page.getByRole('heading', { name: 'ما اللقب؟', exact: true }).first();
      await expect(head).toBeAttached({ timeout: 20_000 });
      const card = head.locator('xpath=ancestor::div[.//*[@aria-label="تحقق" or @aria-label="أظهر الجواب"]][1]');
      await card.getByRole('button').filter({ hasText: /\S/, hasNot: page.getByRole('heading') }).first().click();
      await card.getByRole('button', { name: 'تحقق', exact: true }).click();
      const post = head.locator('xpath=ancestor::div[.//*[@aria-label="شارك البطاقة"]][1]');
      await post.getByRole('button', { name: 'شارك البطاقة' }).first().click();
      await expect(page.getByLabel('الصورة', { exact: true })).toBeVisible({ timeout: 20_000 });
      await expect(page.getByRole('button', { name: 'شارك كصورة' })).toBeEnabled();
    });
  });

  test.describe('with المعجم picked', () => {
    test.use({ seed: { interests: '["lexicon"]', 'interests-surprise': '0' } });

    test("the dictionary card opens its Mukhtar entry, and «في أي مادة؟» asks in the feed with the book under it", async ({ page }) => {
      await open(page, '/');
      await page.mouse.move(380, 500);
      const head = page.getByText('من المعجم', { exact: true }).first();
      const quiz = page.getByRole('heading', { name: 'في أي مادة؟', exact: true }).first();
      await expect(async () => {
        await page.mouse.wheel(0, 3000);
        await expect(head).toBeAttached({ timeout: 1000 });
        await expect(quiz).toBeAttached({ timeout: 1000 });
      }).toPass({ timeout: 30_000 });
      await expect(quiz.locator('xpath=ancestor::div[.//*[@aria-label="تحقق" or @aria-label="أظهر الجواب"]][1]').getByText('مختار الصحاح', { exact: false }).first()).toBeAttached();
      await head.scrollIntoViewIfNeeded();
      await expect(page.getByLabel(/^المادة [ء-ي]/).first()).toBeAttached();
      await page.getByRole('button', { name: 'افتح المادة' }).first().click();
      await expect(page).toHaveURL(/lexicon-entry\?at=\d+/, { timeout: 20_000 });
    });
  });

  test.describe('with مصطلح الحديث picked', () => {
    test.use({ seed: { interests: '["mustalah"]', 'interests-surprise': '0' } });

    test('the hadith term card opens the terms page at its term', async ({ page }) => {
      await open(page, '/');
      await page.mouse.move(380, 500);
      const head = page.getByText('من مصطلح الحديث', { exact: true }).first();
      await expect(async () => {
        await page.mouse.wheel(0, 3000);
        await expect(head).toBeAttached({ timeout: 1000 });
      }).toPass({ timeout: 20_000 });
      const names = HADITH_TERMS.map(each => `افتح ${each.name}`);
      const opener = page.getByRole('button').filter({ visible: true }).and(page.locator(names.map(name => `[aria-label="${name}"]`).join(','))).first();
      const term = (await opener.getAttribute('aria-label'))!.replace(/^افتح /, '');
      await opener.click();
      await expect(page).toHaveURL(/\/hadith-terms/);
      await expect(page.getByRole('heading', { name: `${term}، أنت هنا`, exact: true })).toBeInViewport();
    });
  });

  test.describe('with the prophets picked', () => {
    test.use({ seed: { interests: '["prophets"]', 'interests-surprise': '0' } });

    test('a story card opens the page of a told prophet', async ({ page }) => {
      await open(page, '/');
      const card = page.getByRole('button', { name: /^افتح قصة .+ عليه(ما)? السلام$/ }).first();
      await page.mouse.move(380, 500);
      await expect(async () => {
        await page.mouse.wheel(0, 2000);
        await expect(card).toBeAttached({ timeout: 1000 });
      }).toPass({ timeout: 20_000 });
      const name = (await card.getAttribute('aria-label'))!.replace('افتح قصة ', '');
      await card.click();
      await expect(page).toHaveURL(/\/prophets\/[^/?]+$/);
      await expect(page.getByText(name, { exact: true }).filter({ visible: true }).first()).toBeVisible();
    });
  });

  test('the search finds a surah and opens it', async ({ page }) => {
    await open(page, '/');
    // The closed box says what it searches, as every other page's search box does (home feed audit, 2026-12-05).
    await expect(page.getByRole('button', { name: 'البحث' })).toContainText('ابحث في كل شيء');
    await page.getByRole('button', { name: 'البحث' }).click();
    await page.getByLabel('ابحث في كل شيء').fill('الكهف');
    await page.getByRole('link', { name: `١٨ ${S(18)}` }).click();
    await mushafAt(page, '18:1', 293);
  });

  test('settings open as a page from home (owner, 2026-12-15), and «اعرض الترحيب من جديد» brings the welcome back', async ({ page }) => {
    await open(page, '/');
    await page.getByRole('button', { name: 'الإعدادات' }).click();
    await expect(page).toHaveURL(/\/settings$/);
    await page.getByRole('button', { name: 'اعرض الترحيب من جديد' }).click();
    await expect(page.getByRole('heading', { name: 'ما تحفظ من القرآن؟' })).toBeVisible();
  });

  // About, privacy and the sources are pages of the app, offline (owner, 2026-11-18), not links to the website.
  for (const [label, text] of [['عن نمق', ABOUT_INTRO.ar], ['المصادر والتراخيص', ATTRIBUTIONS_INTRO.ar], ['سياسة الخصوصية', PRIVACY[0].body.ar]]) {
    test(`the settings page opens «${label}» in the app`, async ({ page }) => {
      await open(page, '/');
      await page.getByRole('button', { name: 'الإعدادات' }).click();
      await page.getByRole('link', { name: label }).click();
      await expect(page.getByText(text).first()).toBeVisible();
      expect(new URL(page.url()).host).not.toBe('namaq.vercel.app');
    });
  }
});

// «مدونتي» (owner 2026-12-12, option أ): one list, newest first, and a chip for each kind kept; «آيات» brings back the
// mushaf's order and the juz bars.
test.describe('«مدونتي» with more than ayat', () => {
  test.use({ seed: { bookmarks: [
    { id: 'ayah:2:255', text: '', href: '', savedAt: Date.UTC(2026, 11, 9) },
    { id: 'event:badr', text: 'غزوة بدر', href: '', savedAt: Date.UTC(2026, 11, 11) },
    { id: 'hadith:bukhari:1', text: '', href: '', savedAt: Date.UTC(2026, 11, 12) },
  ] } satisfies Seed });

  test('lists newest first under kind chips, and «آيات» shows the ayat in the mushaf\'s order', async ({ page }) => {
    await open(page, '/library');
    await expect(page.getByRole('radio')).toHaveText(['الكل', 'آيات', 'أحاديث', 'غزوات']);
    await expect(page.getByText(/، محفوظة? /)).toHaveText([/^حديث، محفوظ /, /^غزوة، محفوظة /, /^آية، محفوظة /]);
    await expect(page.getByLabel(/^الأجزاء،/)).toHaveCount(0);
    await page.getByRole('radio', { name: 'آيات', exact: true }).click();
    await expect(page.getByRole('heading', { name: /^سورة / })).toHaveText([`سورة ${S(2)}`]);
    await expect(page.getByLabel(/^الأجزاء،/)).toBeVisible();
    await page.getByRole('radio', { name: 'غزوات', exact: true }).click();
    await expect(page.getByText(/، محفوظة? /)).toHaveText([/^غزوة، محفوظة /]);
  });
});

test.describe('a returning user', () => {
  test.use({ seed: returningUser() });

  // A saved ayah is a card with its buttons in the row under it, like every card (owner, 2026-11-20).
  test('a saved ayah opens on its mushaf page from the button under its card', async ({ page }) => {
    await open(page, '/');
    await openTool(page, 'مدونتي');
    await expect(page.getByLabel(/^آية: ٱللَّهُ لَآ إِلَٰهَ/)).toBeVisible();
    await page.getByRole('tab', { name: 'المحفوظات', exact: true }).click();
    await page.getByRole('button', { name: 'في المصحف' }).click();
    await mushafAt(page, '2:255', 42);
  });

  // «مدونتي» in the mushaf's order (owner, 2026-11-24): each surah's name over what was kept in it, a line of what and when
  // above each card (none above a forgotten ayah, owner 2026-12-15), and a strip of the juz whose lit juz takes the list there.
  test('«مدونتي» lists what was kept in the mushaf\'s order under the surahs\' names, and the juz bars go to it', async ({ page }) => {
    await open(page, '/');
    await openTool(page, 'مدونتي');
    const heads = page.getByRole('heading', { name: /^سورة / });
    await expect(heads).toHaveText([`سورة ${S(2)}`, `سورة ${S(18)}`]);
    await expect(page.getByText(/^تأملي، كتبته يوم /)).toBeVisible();
    await expect(page.getByText(/^منسيّة|نسيتها يوم/)).toHaveCount(0);
    // The juz as bars, the first on the right (owner, 2026-11-24: like a histogram): lifting the finger on the fifteenth,
    // where الكهف ١٠ is, takes the list there.
    const strip = await page.getByLabel(/^الأجزاء،/).boundingBox();
    await page.mouse.click(strip!.x + strip!.width * (1 - 14.5 / 30), strip!.y + strip!.height / 2);
    await expect(page.getByRole('heading', { name: `سورة ${S(18)}` })).toBeInViewport();
    await page.getByLabel('ابحث في مدونتي').fill('الكهف');
    await expect(heads).toHaveText([`سورة ${S(18)}`]);
  });

  // Where the ayah is the subject, «افتح» opens its page with everything on it (owner, 2026-11-22).
  test('a saved ayah opens its own page from «افتح», with its tafsir and the mushaf one tap away', async ({ page }) => {
    await open(page, '/');
    await openTool(page, 'مدونتي');
    await page.getByRole('tab', { name: 'المحفوظات', exact: true }).click();
    await page.getByRole('button', { name: 'افتح صفحة الآية', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'التفسير', exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'في المصحف' }).filter({ visible: true }).click();
    await mushafAt(page, '2:255', 42);
  });

  // The first saved card comes after two batches of the feed (hasSavedCard in shared/feedSeen.ts), so the test scrolls to
  // the end for each batch rather than a screen at a time.
  test('a saved ayah comes up in the feed as that ayah alone', async ({ page }) => {
    await open(page, '/');
    const saved = page.getByRole('heading', { name: 'من المحفوظات', exact: true });
    await expect(async () => {
      await wheelToEnd(page);
      await expect(saved).toBeAttached({ timeout: 1000 });
    }).toPass({ timeout: 20_000 });
    await expect(page.getByText(`${S(2)} ٢٥٥`, { exact: true }).first()).toBeAttached();
    const card = saved.first().locator('xpath=ancestor::div[.//*[@data-testid="feed-card"]][1]').getByTestId('feed-card');
    // Only the saved ayah, not the mushaf lines around it: al-Baqarah 254 and 256 share 255's lines on the page.
    await expect(card).toContainText(num(255));
    await expect(card).not.toContainText(num(254));
    await expect(card).not.toContainText(num(256));
  });

  test('a remembered ayah stays on screen lit, and its mark is removed (owner 2026-12-14)', async ({ page }) => {
    await open(page, '/');
    // The recall card, by its title: an openings card further down has the same buttons.
    const recall = page.getByRole('heading', { name: 'هل تذكرها؟', exact: true });
    await expect(recall).toHaveCount(1);
    await page.getByRole('button', { name: 'أظهر الآية التالية' }).first().click();
    await page.getByRole('button', { name: 'تذكّرتها' }).first().click();
    // A card never vanishes on a tap (owner, 2026-11-22): it stays until the next visit.
    await expect(recall).toHaveCount(1);
    await expect.poll(async () => (await stored<Record<string, unknown>>(page, 'ayah-forgot'))?.['18:10']).toBeUndefined();
    // Whoever is memorizing needs the page around the ayah (owner, 2026-12-30).
    await page.getByRole('button', { name: 'افتح الآية في المصحف', exact: true }).first().click();
    await mushafAt(page, '18:10', 294);
  });

  test('no name of a section at the top of Home breaks onto a second line on a narrow phone', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await open(page, '/');
    const names = ['القرآن', 'الحديث', 'التراجم', 'المشاهد', 'الاختبارات', 'الأدوات'];
    const lines = await Promise.all(names.map(name => page.getByRole('link', { name, exact: true }).getByText(name, { exact: true }).evaluate(el => {
      const words = document.createRange();
      words.selectNodeContents(el);
      return new Set([...words.getClientRects()].map(({ top }) => Math.round(top))).size;
    })));
    expect(lines).toEqual(names.map(() => 1));
  });

  test('the recall card keeps its recite buttons inside it, and once the ayah shows they turn into «تذكّرتها» and «نسيتها»', async ({ page }) => {
    // Owner, 2026-12-04 (option ج): under the card only the row every card has, «افتح» first and «شارك» last; the card's own buttons sit at its foot.
    await page.setViewportSize({ width: 360, height: 800 });
    await open(page, '/');
    const card = page.getByTestId('feed-card').filter({ has: page.getByRole('toolbar', { name: 'أدوات التسميع' }) }).first();
    await expect(card).toBeVisible();
    await expect(page.getByRole('button', { name: 'تذكّرتها' })).toHaveCount(0);
    const post = card.locator('xpath=ancestor::div[.//*[@role="heading"]][1]');
    const openButton = await post.getByRole('button', { name: 'افتح الآية في المصحف' }).first().elementHandle();
    // Both places in one read: the feed is still drawing, and between two reads it can push the card down.
    const places = await card.evaluate((el, button) => {
      const { bottom, width } = el.getBoundingClientRect();
      return { cardBottom: bottom, cardWidth: width, openTop: button!.getBoundingClientRect().top };
    }, openButton);
    expect(places.openTop).toBeGreaterThanOrEqual(places.cardBottom);
    await card.getByRole('button', { name: 'أظهر الآية التالية' }).click();
    const graded = page.getByTestId('feed-card').filter({ has: page.getByRole('button', { name: 'تذكّرتها', exact: true }) }).first();
    await expect(graded.getByRole('toolbar', { name: 'أدوات التسميع' })).toHaveCount(0);
    const grades = await graded.getByRole('button', { name: /^(تذكّرتها|نسيتها)$/ }).all();
    expect(grades.length).toBeGreaterThan(0);
    for (const grade of grades) {
      const half = (await grade.boundingBox())!;
      expect(half.height).toBeGreaterThanOrEqual(44);
      expect(half.width).toBeGreaterThanOrEqual(places.cardWidth / 2 - 2);
    }
  });

  test('the recall card reveals a word at a time, and with the pen takes what the pen setting asks in write boxes and grades it', async ({ page }) => {
    await open(page, '/');
    await expect(page.getByRole('button', { name: 'أظهر الكلمة التالية' }).first()).toBeVisible();
    await page.getByRole('button', { name: 'اكتب كل آية كاملة' }).first().click();
    const boxes = page.getByRole('button', { name: 'اكتب هذه الكلمة' });
    await expect(boxes.first()).toBeVisible();
    const count = await boxes.count();
    expect(count).toBeGreaterThan(0);
    await boxes.first().click();
    for (let i = 0; i < count; i++) await page.keyboard.type('خطا ');
    await expect(page.getByLabel('كتبت: خطا').first()).toBeVisible();
    await expect.poll(async () => (await stored<Record<string, { forgot: number }>>(page, 'ayah-forgot'))?.['18:10']?.forgot).toBe(2);
  });

  test('a tap on the recall card does what a tap does in recite mode', async ({ page }) => {
    await open(page, '/');
    const head = page.getByRole('heading', { name: 'هل تذكرها؟', exact: true });
    const whole = page.getByRole('button', { name: 'أظهر الآية التالية' }).first();
    const undo = page.getByRole('button', { name: 'ارجع خطوة' }).first();
    await expect(undo).toBeDisabled();
    await whole.scrollIntoViewIfNeeded();
    const top = (await head.boundingBox())!;
    const bottom = (await whole.boundingBox())!;
    const at = { x: 195, y: (top.y + top.height + bottom.y) / 2 };
    // Recite mode's double tap shows the next word (its default), so the ayah is not whole yet.
    await page.mouse.dblclick(at.x, at.y);
    await expect(undo).toBeEnabled();
    await expect(whole).toBeEnabled();
    // Its tap shows the whole ayah (its default), and the card asks whether it was remembered.
    await page.waitForTimeout(400);
    await page.mouse.click(at.x, at.y);
    await expect(page.getByRole('button', { name: 'تذكّرتها', exact: true }).first()).toBeVisible();
  });

  test('the forgotten review opens the recite sheet with what was forgotten picked, then the mushaf in recite mode', async ({ page }) => {
    await open(page, '/');
    await page.getByRole('button', { name: 'راجع ما نسيت' }).click();
    await expect(page.getByRole('radio', { name: /^ما نسيت/ })).toBeChecked();
    await page.getByRole('button', { name: /^راجع / }).click();
    await expect.poll(() => readerPage(page)).toBe(294);
    await reciteBarsHidden(page);
  });

  test('the notes list in «مدونتي» lists the notes, and a note can be deleted', async ({ page }) => {
    await open(page, '/');
    await openTool(page, 'مدونتي');
    await page.getByRole('tab', { name: 'تأملاتي', exact: true }).click();
    await expect(page.getByLabel('تأمل: تأمل في الحي القيوم')).toBeVisible();
    await page.getByRole('button', { name: 'احذف التأمل' }).click();
    await expect(page.getByLabel(/^تأمل:/)).toHaveCount(0);
    await expect.poll(() => stored(page, 'ayah-notes')).toEqual({});
  });
});

test.describe('the forgotten list', () => {
  test.use({ seed: { 'ayah-forgot': { '2:255:3': { forgot: 2, at: 10 }, '2:255:9': { forgot: 1, at: 11 }, '112:2': { forgot: 1, at: 20 } } } });

  // Owner, 2026-11-23: each forgotten ayah is asked as recite mode asks it, one card per ayah however many of its words were forgotten.
  test('asks each forgotten ayah once, and its tick removes every forgotten word of it until taken back', async ({ page }) => {
    await open(page, '/library?tab=forgotten');
    await expect(page.getByRole('button', { name: 'أظهر الكلمة التالية' })).toHaveCount(2);
    const whole = page.getByRole('button', { name: 'أظهر الآية التالية' });
    await expect(async () => {
      if (await whole.count()) await whole.first().click();
      expect(await whole.count()).toBe(0);
    }).toPass({ timeout: 15_000 });
    const tick = page.getByRole('button', { name: 'تذكّرتها', exact: true }).first();
    await tick.click();
    await expect.poll(async () => Object.keys((await stored<object>(page, 'ayah-forgot')) ?? {})).toEqual(['112:2']);
    // The card keeps its place, and a second tap puts both marks back as they were.
    await expect(page.getByRole('button', { name: 'تذكّرتها', exact: true })).toHaveCount(2);
    await tick.click();
    await expect.poll(async () => Object.keys((await stored<object>(page, 'ayah-forgot')) ?? {}).sort()).toEqual(['112:2', '2:255:3', '2:255:9']);
  });
});

test.describe('the nasab fill card', () => {
  test.use({ seed: { interests: '["tarajim"]', 'interests-surprise': '0' } });

  // Owner, 2026-12-04 (option ب): the nasab is one line as the books write it, every father shown but the one asked.
  test('reads the nasab as one line with a single blank, and the blank takes the answer once checked', async ({ page }) => {
    await open(page, '/');
    const head = page.getByRole('heading', { name: 'أكمل النسب', exact: true }).first();
    await expect(async () => {
      await page.mouse.wheel(0, 2000);
      await expect(head).toBeAttached({ timeout: 1000 });
    }).toPass({ timeout: 30_000 });
    const card = head.locator('xpath=ancestor::div[.//*[@aria-label="تحقق" or @aria-label="أظهر الجواب"]][1]');
    await card.scrollIntoViewIfNeeded();
    const line = card.getByLabel(/^النسب: /);
    await expect(line).toHaveAttribute('aria-label', /^النسب: .+ (بن|بنت) فراغ( |$)/);
    await expect(card.getByText('…', { exact: true })).toHaveCount(0);
    await expect(card.getByRole('button', { name: 'تلميح: ابحث عن الجواب' })).toBeAttached();
    const asked = (await line.getAttribute('aria-label'))!;
    await card.getByRole('button').filter({ hasText: /\S/, hasNot: page.getByRole('heading') }).first().click();
    await card.getByRole('button', { name: 'تحقق', exact: true }).click();
    await expect(page.getByLabel(asked, { exact: true })).toHaveCount(0);
    await expect(page.getByLabel(asked.split(' فراغ')[0])).toHaveCount(1);
  });
});

test.describe('balagha terms in the feed', () => {
  test.use({ seed: { interests: '["balagha"]', 'interests-surprise': '0' } });

  test('a «ما الأسلوب؟» card, once answered, opens each choice\'s definition in a sheet with a way to its page', async ({ page }) => {
    await open(page, '/');
    await expect(page.getByRole('heading', { name: 'ما الأسلوب؟', exact: true }).first()).toBeAttached({ timeout: 20_000 });
    const card = page.getByRole('heading', { name: 'ما الأسلوب؟', exact: true }).first().locator('xpath=ancestor::div[.//*[@aria-label="تحقق" or @aria-label="أظهر الجواب"]][1]');
    await card.scrollIntoViewIfNeeded();
    await expect(page.getByRole('button', { name: /^تعريف / })).toHaveCount(0);
    await card.getByRole('button').filter({ hasText: /\S/, hasNot: page.getByRole('heading') }).first().click();
    await card.getByRole('button', { name: 'تحقق', exact: true }).click();
    const chips = page.getByRole('button', { name: /^تعريف / });
    await expect(chips.first()).toBeVisible();
    const name = (await chips.first().textContent())!.replace(/^تعريف /, '');
    await chips.first().click();
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'أمثلته في مصطلحات البلاغة' }).click();
    await expect(page.getByRole('heading', { name: /^أمثلته في الإتقان/ })).toBeVisible();
  });

  test('the feed\'s term card opens the term\'s page', async ({ page }) => {
    await open(page, '/');
    await page.mouse.move(195, 500);
    await expect(async () => {
      await page.mouse.wheel(0, 3000);
      expect(await page.getByText('من مصطلحات البلاغة', { exact: true }).count()).toBeGreaterThan(0);
    }).toPass({ timeout: 30_000 });
    await page.getByText('من مصطلحات البلاغة', { exact: true }).first().scrollIntoViewIfNeeded();
    const action = page.getByRole('button', { name: /: تعريفه وأمثلته$/ }).first();
    const name = (await action.getAttribute('aria-label'))!.replace(/: تعريفه وأمثلته$/, '');
    await action.click();
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
  });
});

// The first day, counted from one set day so every run opens the same one, whose tafsir card is an ayah al-Sa'di quotes whole, or not.
function dayWithTafsir(whole: boolean) {
  const words = new Map((corpus.ayat as { key: string; words: string[] }[]).map(ayah => [ayah.key, ayah.words]));
  const keys = singleAyahPassages();
  const from = Date.UTC(2026, 11, 1) / 86_400_000;
  for (let day = from; day < from + 366; day++) {
    const key = keys[listStart(keys, 'note-tafsir', day)];
    const fits = whole === sadiQuotesWhole(key, words.get(key)!) && (!whole || tafsirSadiOf(key)!.text.startsWith('﴿'));
    const [surah, ayah] = key.split(':').map(Number);
    if (fits && words.get(key)!.join(' ').includes('ٱ')) return { day, ayah: `${S(surah)} ${num(ayah)}` };
  }
  throw new Error(`no day in a year has a tafsir card with the ayah ${whole ? 'quoted whole' : 'above it'}`);
}

function dayWithTree() {
  const words = new Map((corpus.ayat as { key: string; words: string[] }[]).map(ayah => [ayah.key, ayah.words]));
  const today = Math.floor(Date.now() / 86_400_000);
  for (let day = today; day < today + 366; day++) {
    const pair = dailyPair(generated as unknown as StoredCards, key => words.get(key), day);
    if (pair?.group && !compareMatrixOnly(pair)) return day;
  }
  throw new Error('no day in a year has a pair with a tree');
}
