import { doorTo, expect, onceStill, open, shown, tab, test } from './fixtures';
import { BATTLES, openContent } from '../phoneContent';
import { num } from '../../shared/quran/arabicNumber';

test.beforeAll(async () => { await openContent(); });

// The battles (owner, 2026-11-18): from the tarajim tab, a battle's page with its place on a still map, its numbers,
// its moments in the source's words and the people there. The maps page lists them
// (owner, 2026-12-04: one page for both), each card with its kind, its two armies and its course.
test('a battle picked on the maps opens its page with the numbers its source gives, and the source line opens the words', async ({ page }) => {
  const { counts } = BATTLES.find(battle => battle.slug === 'badr')!;
  const [muslims, others] = [num(counts.muslims!.value), num(counts.others!.value)];
  await open(page, '/');
  await tab(page, 'التراجم').click();
  await page.getByRole('link', { name: 'الخريطة' }).click();
  await page.getByRole('button', { name: 'السنة ٢', exact: true }).click();
  await (await onceStill(page.getByRole('button', { name: 'بدر', exact: true }))).click();
  await expect(page.getByLabel(new RegExp(`^المسلمون ${muslims}، المشركون ${others}`))).toBeAttached();
  await page.getByRole('button', { name: /^غزوة بدر/ }).click();
  await expect(page).toHaveURL(/\/battle\?slug=badr$/);
  for (const [side, count] of [['المسلمون', muslims], ['المشركون', others]]) await expect(page.getByLabel(`${side}، ${count}، على خلاف`, { exact: true })).toBeVisible();
  await page.getByRole('link', { name: doorTo('الأعداد') }).click();
  await expect(page.getByLabel(new RegExp(`^في الميدان: المسلمون ${muslims}، المشركون ${others}`))).toBeVisible();
  // The numbers' one source line opens to the quote they stand on.
  await page.getByRole('button', { name: 'المصدر: سير أعلام النبلاء', exact: true }).first().click();
  await expect(page.getByText(/ثلاثمائة وثلاثة عشر رجلا/)).toBeVisible();
});

// Owner, 2027-01-01: the battles have a page of their own, a list by year under the ruler; the map is «الخريطة».
test('the battles page lists them by year, the ruler keeps one year, and a search finds a battle', async ({ page }) => {
  await open(page, '/');
  await tab(page, 'التراجم').click();
  await page.getByRole('link', { name: 'الغزوات والمعارك' }).click();
  await expect(page).toHaveURL(/\/battles/);
  const year = (name: string) => page.getByRole('heading', { name, exact: true });
  await expect(year('السنة ٢')).toBeVisible();
  await page.getByRole('button', { name: 'السنة ٨', exact: true }).click();
  await expect(year('السنة ٨')).toBeVisible();
  await expect(year('السنة ٢')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'افتح غزوة مؤتة' })).toBeVisible();
  await page.getByRole('button', { name: 'الكل', exact: true }).click();
  await expect(year('السنة ٢')).toBeVisible();
  await page.getByLabel('ابحث في الغزوات والمعارك').fill('اليرموك');
  await expect(year('السنة ٢')).toHaveCount(0);
  await page.getByRole('link', { name: 'افتح معركة اليرموك' }).click();
  await expect(page).toHaveURL(/\/battle\?slug=/);
});

// Owner, 2026-12-30: a battle with stories is its picture, its place and its two counts, then a door to each section.
test('a battle with stories opens each section from a door, and one without them has its sections open', async ({ page }) => {
  await open(page, '/battle?slug=badr');
  await expect(page.getByText('من استشهد يومئذ')).toHaveCount(0);
  await page.getByRole('link', { name: doorTo('ممن شهدها') }).click();
  await expect(page.getByRole('heading', { name: 'ممن شهد غزوة بدر' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'من استشهد يومئذ' })).toBeVisible();
  await page.goBack();
  await page.getByRole('link', { name: doorTo('قصصها') }).click();
  await expect(shown(page.getByRole('link', { name: /المشورة قبل بدر/ }))).toBeAttached();
  const reports = shown(page.getByRole('heading', { name: 'من سير أعلام النبلاء' }));
  await expect(async () => { await page.mouse.wheel(0, 3000); await expect(reports).toBeAttached({ timeout: 500 }); }).toPass();
  await expect(shown(page.getByText('هذا جبريل آخذ برأس فرسه، عليه أداة الحرب', { exact: false }))).toBeAttached();

  await open(page, '/battle?slug=yarmuk');
  await expect(page.getByRole('heading', { name: 'ممن شهدها' })).toBeAttached();
});

test('a passage shared by the battle kind and date appears once with its attribution offline', async ({ page }) => {
  await open(page, '/battle-part?slug=mutah&part=map');
  const source = page.getByRole('button', { name: /^المصدر: سير أعلام النبلاء/ }).first();
  await expect(source).toBeVisible();
  const map = page.getByRole('img', { name: 'خريطة: مؤتة' });
  await expect.poll(() => map.evaluate(element => {
    const images = Array.from(element.querySelectorAll('img'));
    return images.length > 0 && images.every(image => image.complete && image.naturalWidth > 0);
  })).toBe(true);
  await page.context().setOffline(true);
  await source.click();
  await expect(page.getByText(/قدم رسول الله صلى الله عليه وسلم من عمرة القضاء/)).toHaveCount(1);
  await expect(page.getByText(/وقال يونس بن بكير، عن ابن إسحاق.*فليرتض المسلمون رجلا/)).toBeVisible();
});

// Owner, 2026-12-23: a place has its own page, with the cards the app already shows elsewhere and their pictures.
test('a battle leads to the page of its place, whose cards open every battle that was there', async ({ page }) => {
  const placed = BATTLES.filter(battle => battle.place);
  const { slug, place } = placed.find(battle => placed.filter(other => other.place!.name === battle.place!.name).length > 1)!;
  const there = placed.filter(battle => battle.place!.name === place!.name);
  await open(page, `/battle?slug=${slug}`);
  // The page names the place in words, since most quotes describe it without its name; the map draws the name too.
  await expect(shown(page.getByText(place!.name, { exact: true }).and(page.locator(':not(svg *)')))).toBeVisible();
  await shown(page.getByRole('button', { name: 'صفحة الموضع' })).click();
  await expect(shown(page.getByRole('heading', { name: place!.name, exact: true }))).toBeVisible();
  await expect(shown(page.getByText(place!.quote!.text))).toBeVisible();
  for (const battle of there) await expect(shown(page.getByRole('link').filter({ hasText: battle.name })).first()).toBeVisible();
  const other = there.find(battle => battle.slug !== slug)!;
  await shown(page.getByRole('link').filter({ hasText: other.name })).first().click();
  await expect(page).toHaveURL(new RegExp(`/battle\\?slug=${other.slug}$`));
});

test('an ayah leads to the place it came down at, which leads back to the ayah', async ({ page }) => {
  await open(page, '/ayah?key=16:126');
  await shown(page.getByRole('link', { name: 'أين نزلت، على خلاف' })).first().click();
  await shown(page.getByRole('button', { name: 'أحد', exact: true })).first().click();
  await expect(page).toHaveURL(/\/place\?/);
  const uhud = shown(page.getByRole('heading', { name: 'آيات نزلت في أحد' }));
  await expect(uhud).toBeVisible();
  await expect(uhud.locator('..').getByText('على خلاف', { exact: true })).toBeVisible();

  await open(page, '/ayah-part?key=5:6&part=place');
  await shown(page.getByRole('button', { name: 'البيداء', exact: true })).first().click();
  const bayda = shown(page.getByRole('heading', { name: 'آيات نزلت في البيداء' }));
  await expect(bayda).toBeVisible();
  await expect(bayda.locator('..').getByText('على خلاف', { exact: true })).toHaveCount(0);
});
