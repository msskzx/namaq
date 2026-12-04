import { expect, open, tab, test, type Seed } from './fixtures';

// The maps page (owner, 2026-12-04; sketch /mnt/project-files/maps-page/sketch/ruler-final-dark.png): one map of every place,
// one timeline of years on a ruler with the undated last, every pin with its book, a search in the top bar that finds a
// battle in place, and the feed's year card opening it at its year.
test('the tarajim tab opens the maps; a year on the ruler lights its places and a search finds a battle in place with its book', async ({ page }) => {
  await open(page, '/');
  await tab(page, 'التراجم').click();
  await page.getByRole('link', { name: 'الخرائط' }).click();
  await expect(page.getByRole('tab', { name: 'في حياته ﷺ' })).toHaveCount(0);
  await page.getByRole('button', { name: 'السنة ٩' }).click();
  await expect(page.getByRole('heading', { name: /^السنة ٩/ })).toBeVisible();
  await expect(page.getByRole('img', { name: /^خريطة: .*تبوك/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'افتح غزوة تبوك' })).toBeVisible();
  await page.getByRole('button', { name: 'السنة ١٥' }).click();
  await expect(page.getByRole('button', { name: 'افتح معركة القادسية' })).toBeVisible();

  // The sheet comes up while a search is typed, so its results stay above the keyboard, and goes back down to show the pick.
  await page.getByLabel('ابحث في الخرائط').fill('اليرموك');
  await expect(page.getByRole('button', { name: 'أنزل اللوح' })).toBeVisible();
  await page.getByRole('button', { name: 'معركة اليرموك' }).click();
  await expect(page.getByRole('button', { name: 'ارفع اللوح' })).toBeVisible();
  // A pick finds its battle in place (owner, 2026-12-04): no second sheet; its year stays, its card is marked and its pin ringed.
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByLabel('معركة اليرموك، أنت هنا')).toBeVisible();
  await expect(page.getByRole('button', { name: /اليرموك، أنت هنا$/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /^المصدر: .*معجم البلدان.*GeoNames/ }).first()).toBeVisible();
  await expect(page.getByRole('heading', { name: 'لم يذكر المصدر سنتها' })).toBeVisible();
});

test.describe('the year card', () => {
  test.use({ seed: { bookmarks: [{ id: 'card:battle-year:5', text: '', href: '', savedAt: Date.now() }] } satisfies Seed });
  test('shows the year on the map, its button under the card, and opens the maps at that year', async ({ page }) => {
    await open(page, '/library');
    await expect(page.getByRole('img', { name: /^خريطة: .*المدينة/ })).toBeVisible();
    await page.getByRole('button', { name: 'افتح السنة ٥ في الخرائط' }).click();
    await expect(page).toHaveURL(/\/atlas\?year=5/);
    await expect(page.getByRole('button', { name: 'افتح غزوة الخندق' })).toBeVisible();
  });
});

// «أين كانت؟» (owner, 2026-11-23): the reader taps a place on the map; the pins name no place until answered.
test('«أين كانت؟» asks a battle\'s place on the map and names the places once answered', async ({ page }) => {
  await open(page, '/quiz/solo');
  await page.getByRole('button', { name: 'أين كانت؟' }).click();
  await page.getByRole('button', { name: 'متشابهات القرآن', exact: true }).click();
  await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();
  const pins = page.getByRole('button', { name: /^موضع [٠-٩]+$/ });
  await expect(pins.first()).toBeVisible();
  await pins.first().click();
  await page.getByRole('button', { name: 'تحقق', exact: true }).click();
  await expect(page.getByRole('button', { name: /^موضع / })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /^المصدر: .*GeoNames، رقم / }).or(page.getByText(/GeoNames/)).first()).toBeVisible();
});
