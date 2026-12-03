import { expect, open, test, openCards } from './fixtures';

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

  test('only the home page shows the logo; other pages go home by the home tab', async ({ page }) => {
    await open(page, '/');
    await expect(page.getByRole('button', { name: 'الصفحة الرئيسية' })).toHaveCount(1);
    await page.getByRole('tab', { name: 'القرآن' }).click();
    await expect(page).toHaveURL(/\/quran$/);
    await expect(page.getByRole('button', { name: 'الصفحة الرئيسية' })).toHaveCount(0);
    await page.getByRole('tab', { name: 'الرئيسية' }).click();
    await expect(page).toHaveURL(/\/$/);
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

  test('the saved list opened from home goes home by its arrow', async ({ page }) => {
    await open(page, '/');
    await page.getByRole('button', { name: 'مدونتي', exact: true }).click();
    await expect(page).toHaveURL(/\/library/);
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
  await page.getByRole('link', { name: /^أبو بكر الصديق/ }).first().click();
  await expect(page).toHaveURL(/\/person\?slug=/);
  await expect(page.getByRole('tab', { name: 'الرئيسية' })).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('button', { name: 'رجوع' }).last().click();
  await expect(page).toHaveURL(/\/search/);
});
