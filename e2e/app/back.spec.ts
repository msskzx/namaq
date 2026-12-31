import type { Locator, Page } from '@playwright/test';
import { surahName as S } from '../../shared/quran/surahNames';
import { expect, longPress, loose, open, openCards, openTool, test } from './fixtures';

// The home and Quran buttons hold page stacks, so the back arrow (and the swipe from the right edge on a phone) goes one page back.
// A Quran tool's grid goes straight to the Quran hub (owner, 2026-11-15).
test.describe('going back', () => {
  test('a Quran tool goes back to the Quran hub, and the Quran button comes back to the tool', async ({ page }) => {
    await open(page, '/');
    await page.getByRole('tab', { name: 'القرآن' }).click();
    await expect(page).toHaveURL(/\/quran$/);
    await page.getByRole('link', { name: 'الأقسام' }).click();
    await expect(page).toHaveURL(/\/oaths/);
    await page.getByRole('tab', { name: 'الرئيسية' }).click();
    await expect(page).toHaveURL(/\/$/);
    await page.getByRole('tab', { name: 'القرآن' }).click();
    await expect(page).toHaveURL(/\/oaths/);
    await page.getByRole('button', { name: 'أدوات القرآن' }).last().click();
    await expect(page).toHaveURL(/\/quran$/);
  });

  // Back returns to where the reader was (docs/plans/links-stay-in-tab.md): it used to skip the scene a page was opened from.
  test('a page opened from a scene goes back to the scene, and the scene to the page it was opened from', async ({ page }) => {
    await open(page, '/scenes');
    await page.getByRole('textbox', { name: 'ابحث في المشاهد' }).fill('بحر لجي');
    await page.getByRole('link', { name: `افتح مشهد ${S(24)} ٤٠` }).click();
    // `cover` says the scene grew from its picture: the dark sea's card once had no width, and opened without it (#2032).
    await expect(page).toHaveURL(/\/scene\?.*cover=/);
    const scene = page.url();
    await page.getByRole('button', { name: 'أدوات الآية' }).filter({ visible: true }).click();
    await page.getByRole('button', { name: 'صفحة الآية' }).click();
    await expect(page).toHaveURL(/\/ayah\?/);
    await page.getByRole('button', { name: 'رجوع' }).filter({ visible: true }).last().click();
    await expect(page).toHaveURL(scene);
    await page.getByRole('button', { name: 'رجوع' }).filter({ visible: true }).last().click();
    await expect(page).toHaveURL(/\/scenes$/);
  });

  // The quizzes tab opens its quizzes as one modal at a time, and gave a scene the same: back skipped the first of two (#1906).
  test('in the quizzes tab a scene opened twice goes back one page at a time', async ({ page }) => {
    const scene = page.getByRole('link', { name: /^افتح مشهد/ }).filter({ visible: true }).last();
    await open(page, '/(tabs)/(quizzes)/ayah?key=24:40');
    await scene.click();
    await expect(page).toHaveURL(/\/scene\?/);
    await page.getByRole('button', { name: 'أدوات الآية' }).filter({ visible: true }).last().click();
    await page.getByRole('button', { name: 'صفحة الآية' }).click();
    await expect(page).toHaveURL(/\/ayah\?/);
    await scene.click();
    await expect(page).toHaveURL(/\/scene\?/);
    for (const before of [/\/ayah\?/, /\/scene\?/, /\/ayah\?/]) {
      await page.getByRole('button', { name: 'رجوع' }).filter({ visible: true }).last().click();
      await expect(page).toHaveURL(before);
    }
  });

  // Owner, 2026-12-03, as iOS does: the open tab's button takes a page above the tab's first page back to it, and on that first page
  // scrolls it to the top.
  test('the open tab\'s button takes a tool back to the hub, and the home button scrolls home to the top', async ({ page }) => {
    await open(page, '/');
    const quran = page.getByRole('tab', { name: 'القرآن' });
    await quran.click();
    await page.getByRole('link', { name: 'الأقسام' }).click();
    await expect(page).toHaveURL(/\/oaths/);
    await quran.click();
    await expect(page).toHaveURL(/\/quran$/);
    const home = page.getByRole('tab', { name: 'الرئيسية' });
    await home.click();
    const search = page.getByRole('button', { name: 'البحث' });
    await page.mouse.move(220, 500);
    await expect(async () => {
      await page.mouse.wheel(0, 2000);
      await expect(search).not.toBeInViewport({ timeout: 500 });
    }).toPass({ timeout: 10_000 });
    await home.click();
    await expect(search).toBeInViewport();
    await expect(page).toHaveURL(/\/$/);
  });

  // Links open in the tab you are in (owner, 2026-12-03, docs/plans/links-stay-in-tab.md): a tool opened outside the Quran tab
  // shows a back arrow instead of the tools grid, and back returns to the page it was opened from.
  test('a compare opened from a tree goes back to the tree, not to the Quran hub', async ({ page }) => {
    await openCards(page);
    await page.getByRole('button', { name: 'في المقارنة' }).first().click();
    const pick = page.getByRole('dialog');
    if (await pick.isVisible().catch(() => false)) await pick.getByRole('button').first().click();
    await expect(page).toHaveURL(/\/compare/);
    await expect(page.getByRole('button', { name: 'أدوات القرآن' })).toHaveCount(0);
    await page.getByRole('button', { name: 'رجوع' }).last().click();
    await expect(page).toHaveURL(/\/branches/);
  });

  test('the search goes back home, by its arrow or the home button', async ({ page }) => {
    await open(page, '/');
    await page.getByRole('button', { name: 'البحث' }).click();
    await expect(page).toHaveURL(/\/search/);
    await page.getByRole('button', { name: 'رجوع' }).last().click();
    await expect(page).toHaveURL(/\/$/);
    await page.getByRole('button', { name: 'البحث' }).click();
    await expect(page).toHaveURL(/\/search/);
    await page.getByRole('tab', { name: 'الرئيسية' }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test.describe('with the mutashabih picked', () => {
    test.use({ seed: { interests: '["mutashabih"]', 'interests-surprise': '0' } });

    test('a tree opened from home goes back home', async ({ page }) => {
      await open(page, '/');
      const button = page.getByRole('button', { name: 'افتح الشجرة في متشابهات القرآن' }).first();
      await button.scrollIntoViewIfNeeded();
      await button.click();
      await expect(page).toHaveURL(/\/branches/);
      await page.getByRole('button', { name: 'رجوع' }).last().click();
      await expect(page).toHaveURL(/\/$/);
    });
  });

  test('a tool opened again comes to the front with what it was opened for, not as a second copy', async ({ page }) => {
    await openCards(page);
    await page.getByRole('button', { name: 'في المقارنة' }).first().click();
    const pick = page.getByRole('dialog');
    if (await pick.isVisible().catch(() => false)) await pick.getByRole('button').first().click();
    await expect(page).toHaveURL(/\/compare/);
    await page.getByRole('button', { name: 'افتح في متشابهات القرآن' }).first().click();
    await expect(page).toHaveURL(/\/branches/);
    // One trees page, brought to the front: going back leaves the trees, it does not land on another copy of them.
    await expect(page.getByRole('button', { name: 'في المقارنة' }).first()).toBeVisible();
    await page.getByRole('button', { name: 'رجوع' }).last().click();
    await expect(page).not.toHaveURL(/\/branches/);
  });

  test('the saved list opened from the tools goes back to them, then home, by its arrow', async ({ page }) => {
    await open(page, '/');
    await openTool(page, 'مدونتي');
    await expect(page).toHaveURL(/\/library/);
    await page.getByRole('button', { name: 'رجوع' }).last().click();
    await expect(page).toHaveURL(/\/tools$/);
    await page.getByRole('button', { name: 'رجوع' }).last().click();
    await expect(page).toHaveURL(/\/$/);
  });
});

// Owner, 2026-12-03 (docs/plans/links-stay-in-tab.md): a person opens in the tab you are in, so the home tab stays lit and back
// returns to the search, where before it switched to the Tarajim tab and back went to its hub.
test('a person found from home opens in the home tab, and back returns to the search', async ({ page }) => {
  await open(page, '/');
  await page.getByRole('button', { name: 'البحث' }).click();
  await page.getByLabel('ابحث في كل شيء').fill('أبو بكر الصديق');
  await page.getByRole('link', { name: loose(/^أبو بكر الصديق/) }).first().click();
  await expect(page).toHaveURL(/\/person\?slug=/);
  await expect(page.getByRole('tab', { name: 'الرئيسية' })).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('button', { name: 'رجوع' }).last().click();
  await expect(page).toHaveURL(/\/search/);
});

// Owner, 2026-12-20: every search result opens its own page, not a sheet over the search; an ayah opens the mushaf
// with the words searched for picked.
test('an ayah found from home opens the mushaf with the searched word picked, and a found word opens its word page', async ({ page }) => {
  await open(page, '/');
  await page.getByRole('button', { name: 'البحث' }).click();
  await page.getByLabel('ابحث في كل شيء').fill('الراشدون');
  await page.getByRole('link', { name: `${S(49)} ٧` }).first().click();
  await expect(page).toHaveURL(/\/mushaf\?at=49(%3A|:)7&word=\d+$/);
  await page.getByRole('button', { name: 'رجوع' }).last().click();
  await expect(page).toHaveURL(/\/search/);
  await page.getByRole('link', { name: /، مرة$/ }).first().click();
  await expect(page).toHaveURL(/\/word\?ids=/);
});

// The mushaf and the library have no bar button of their own: the bar lights the Quran or home button over them. Leaving
// them through that button and coming back by a link lands on their first page, with nothing left over from before
// (docs/plans/links-stay-in-tab.md).
test('the library and the mushaf keep no page from before when left through the lit bar button', async ({ page }) => {
  await open(page, '/books');
  await page.getByRole('link', { name: 'تيسير الكريم الرحمن' }).click();
  await expect(page).toHaveURL(/\/book\?/);
  await page.getByRole('tab', { name: 'الرئيسية' }).click();
  await expect(page).toHaveURL(/\/$/);
  await openTool(page, 'المكتبة');
  await expect(page).toHaveURL(/\/books$/);
  await page.getByRole('button', { name: 'رجوع' }).filter({ visible: true }).click();
  await expect(page).toHaveURL(/\/tools$/);

  await open(page, '/read');
  const word = page.getByText('ٱلۡحَمۡدُ', { exact: true }).first();
  await expect(async () => { await longPress(page, word); await expect(page.getByRole('toolbar')).toBeVisible({ timeout: 1500 }); }).toPass({ timeout: 15_000 });
  await page.getByRole('button', { name: 'صفحة الآية', exact: true }).first().click();
  await expect(page).toHaveURL(/\/ayah\?/);
  // The ayah page's own button: the title «مسار السورة» also stands on a card of the home feed, which stays drawn under the reader.
  const ayahPage = page.getByLabel(/^موضوعات سورة/);
  await expect(ayahPage.first()).toBeAttached();
  await page.getByRole('tab', { name: 'القرآن' }).click();
  await page.getByRole('tab', { name: 'الرئيسية' }).click();
  await page.getByRole('button', { name: /^افتح المصحف (حيث توقفت|عند فاصلتك)/ }).first().click();
  await expect(page).toHaveURL(/\/read$/);
  await expect(ayahPage).toHaveCount(0);
});

// Owner, 2026-12-13: the Quran button lit over the mushaf brings the mushaf back when it was the last page open under it,
// as every bar button brings back the page you left in its tab.
test('the Quran button brings the mushaf back when you left the Quran there', async ({ page }) => {
  await open(page, '/');
  await page.getByRole('tab', { name: 'القرآن' }).click();
  await page.getByRole('link', { name: 'المصحف', exact: true }).click();
  await expect(page).toHaveURL(/\/read$/);
  // The reader hides the bars a moment after it opens (with reduced motion they fade where they stand) and a tap on the page
  // brings them back: tap until the bar shows, then press its button.
  const pressInMushaf = (name: 'القرآن' | 'الرئيسية') => expect(async () => {
    const button = page.getByRole('tab', { name });
    const shown = () => button.evaluate(node => {
      let seen = 1;
      for (let at: Element | null = node; at; at = at.parentElement) seen *= Number(getComputedStyle(at).opacity);
      return seen === 1;
    });
    if (!await shown()) await page.mouse.click(220, 480);
    await expect.poll(shown, { timeout: 2000 }).toBe(true);
    await button.click({ timeout: 2000 });
  }).toPass({ timeout: 20_000 });
  await pressInMushaf('الرئيسية');
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole('tab', { name: 'القرآن' }).click();
  await expect(page).toHaveURL(/\/read$/);
  await pressInMushaf('القرآن');
  await expect(page).toHaveURL(/\/quran$/);
});

// Owner, 2026-12-23: two quick presses opened a page twice. Both presses land on the page underneath, which takes touches until
// the new page is drawn (docs/plans/links-stay-in-tab.md).
test.describe('quick presses', () => {
  const links = (page: Page) => page.getByRole('link').filter({ visible: true });
  const pressBoth = (first: Locator, second: Locator) => Promise.all([first, second].map(link => link.evaluate((each: HTMLElement) => each.click())));

  for (const route of ['/people', '/hadith-book?book=forty', '/ayat-surah?surah=1', '/scenes', '/quizzes']) {
    test(`two on one link of ${route} open its page once`, async ({ page }) => {
      await open(page, route);
      const link = links(page).first();
      await expect(link).toBeVisible();
      const from = page.url();
      await pressBoth(link, link);
      await expect(page).not.toHaveURL(from);
      await page.goBack();
      await expect(page).toHaveURL(from);
    });
  }

  test('on two people open both, one above the other', async ({ page }) => {
    await open(page, '/people');
    await expect(links(page).nth(1)).toBeVisible();
    const from = page.url();
    await pressBoth(links(page).nth(0), links(page).nth(1));
    await expect(page).toHaveURL(/\/person\?slug=/);
    await page.goBack();
    await expect(page).toHaveURL(/\/person\?slug=/);
    await page.goBack();
    await expect(page).toHaveURL(from);
  });
});

// Review of #2009, 2026-12-25: the step at the end of a long page opened the next one with the top bar still hidden, so no «رجوع».
for (const [route, next] of [
  ['/hadith-sahih?book=muslim&n=868', 'صحيح مسلم ٨٦٩'],
  ['/hadith-forty?n=2', 'الحديث الثالث'],
]) {
  test(`the step at the end of ${route} opens the next page with «رجوع» on it`, async ({ page }) => {
    await open(page, route);
    const back = page.getByRole('button', { name: 'رجوع', exact: true }).filter({ visible: true });
    await expect(back).toBeInViewport();
    const step = page.getByRole('button', { name: next, exact: true });
    await step.scrollIntoViewIfNeeded();
    await expect(back).not.toBeInViewport();
    await step.click();
    await expect(page.getByRole('heading', { name: next, exact: true })).toBeInViewport();
    await expect(back).toBeInViewport();
  });
}
