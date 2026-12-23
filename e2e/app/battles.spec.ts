import { expect, open, shown, tab, test } from './fixtures';
import { BATTLES, openContent } from '../phoneContent';
import { num } from '../../shared/quran/arabicNumber';

test.beforeAll(async () => { await openContent(); });

// The battles (owner, 2026-11-18): from the tarajim tab, a battle's page with its place on a still map, its numbers,
// its moments in the source's words and the people there. The maps page lists them
// (owner, 2026-12-04: one page for both), each card with its kind, its two armies and its course.
test('the maps list the battles with their numbers, and Badr opens with its map, numbers, moments and people', async ({ page }) => {
  const { counts } = BATTLES.find(battle => battle.slug === 'badr')!;
  const [muslims, others] = [num(counts.muslims!.value), num(counts.others!.value)];
  await open(page, '/');
  await tab(page, 'التراجم').click();
  await page.getByRole('link', { name: 'الغزوات والمعارك' }).click();
  await expect(page.getByRole('link', { name: 'الخرائط' })).toHaveCount(0);
  await page.getByRole('button', { name: 'بدر', exact: true }).click();
  await expect(page.getByLabel(new RegExp(`^المسلمون ${muslims}، المشركون ${others}`))).toBeAttached();
  await expect(page.getByText(/^مجرى الغزوة في /).first()).toBeAttached();
  await page.getByRole('button', { name: /^غزوة بدر/ }).click();
  await expect(page).toHaveURL(/\/battle\?slug=badr$/);
  await expect(page.getByRole('heading', { name: 'غزوة بدر', exact: true })).toBeVisible();
  await expect(page.getByText('غزوة · السنة ٢ للهجرة').filter({ visible: true }).first()).toBeVisible();
  await expect(page.getByRole('img', { name: 'خريطة: بدر' })).toBeVisible();
  await expect(page.getByLabel(new RegExp(`^في الميدان: المسلمون ${muslims}، ${others}`))).toBeVisible();
  await expect(page.getByRole('heading', { name: 'مجرى الغزوة' })).toBeVisible();
  // The home tab stays drawn under this page, hidden from VoiceOver, and its feed shows reports from the stories and battles
  // on some days, so the report checks read only the shown page.
  await expect(shown(page.getByText('هذا جبريل آخذ برأس فرسه، عليه أداة الحرب', { exact: false }))).toBeVisible();
  await expect(page.getByRole('heading', { name: 'من استشهد يومئذ' })).toBeVisible();
  // Every page shares (release 1): the head as one picture, and each scene of the course.
  await expect(page.getByRole('button', { name: 'شارك غزوة بدر' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'شارك المشهد ١' })).toBeVisible();
  // A section's one source line opens to the quote it stands on; the numbers come last.
  await page.getByRole('button', { name: 'المصدر: سير أعلام النبلاء', exact: true }).last().click();
  await expect(page.getByText(/ثلاثمائة وثلاثة عشر رجلا/)).toBeVisible();
});

test('a passage shared by the battle kind and date appears once with its attribution offline', async ({ page }) => {
  await open(page, '/battle?slug=mutah');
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
  await shown(page.getByRole('button', { name: 'صفحة الموضع' })).click();
  await expect(shown(page.getByRole('heading', { name: place!.name, exact: true }))).toBeVisible();
  await expect(shown(page.getByText(place!.quote!.text))).toBeVisible();
  for (const battle of there) await expect(shown(page.getByRole('link').filter({ hasText: battle.name })).first()).toBeVisible();
  const other = there.find(battle => battle.slug !== slug)!;
  await shown(page.getByRole('link').filter({ hasText: other.name })).first().click();
  await expect(page).toHaveURL(new RegExp(`/battle\\?slug=${other.slug}$`));
});
