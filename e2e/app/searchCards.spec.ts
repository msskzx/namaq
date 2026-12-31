import type { Page } from '@playwright/test';
import { openContent, stories } from '../phoneContent';
import { dark, light } from '../../mobile/src/lib/palette';
import { expect, open, test } from './fixtures';

const rgb = (hex: string) => `rgb(${[1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16)).join(', ')})`;

test.beforeAll(async () => { await openContent(); });

const search = async (page: Page, words: string) => {
  await open(page, '/search');
  await page.getByLabel('ابحث في كل شيء').fill(words);
};

// Owner, 2026-12-24 (#1824): the stories a search finds sit under their chapter's one picture, so it never repeats.
test('the stories found of one chapter share its picture, and each opens', async ({ page }) => {
  await search(page, 'يوم بدر');
  const found = stories.filter(story => story.name.includes('يوم بدر'));
  expect(found.length).toBeGreaterThan(1);
  expect(new Set(found.map(story => story.chapter)).size).toBe(1);
  await expect(page.getByRole('link', { name: new RegExp(`^${found[0].chapter}`) })).toHaveCount(1);
  await page.getByRole('link', { name: found[1].name, exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/story\\?slug=${found[1].slug}$`));
});

// iOS stretches a card that grows to the height of the whole wrapping row and the browser doesn't (review of #1853), so this reads
// the style and not the height.
test('a chapter found with no stories under it keeps its own height', async ({ page }) => {
  const { name } = stories.find(story => story.name === story.chapter && stories.filter(each => each.chapter === story.chapter).length === 1)!;
  await search(page, name);
  const card = page.getByTestId('card').and(page.getByRole('link', { name: new RegExp(`^${name} `) }));
  await expect(card).toHaveRole('link');
  await expect(card).toHaveCSS('flex-grow', '0');
});

// Owner, 2026-12-24 (#1824): a long ayah shows a few lines of itself in the results, fading where it goes on, and the
// words searched for are never in a faded line, even where they break over two lines.
test('a long ayah is cut short in the results with its marked words in clear lines', async ({ page }) => {
  await search(page, 'سبيل الله');
  await page.getByRole('button', { name: 'الآيات: عرض الكل' }).click();
  const cards = page.getByTestId('card').filter({ has: page.getByTestId('ayah-place') });
  await expect(cards.first()).toBeVisible();
  const seen = await cards.evaluateAll((all, marks) => all.map(card => {
    const middle = (box: DOMRect) => (box.top + box.bottom) / 2;
    const parts = [...card.querySelectorAll('*')];
    const fades = parts.filter(part => part.tagName === 'svg' && part.querySelector('linearGradient')).map(part => part.getBoundingClientRect());
    const bands = parts.filter(part => marks.includes(getComputedStyle(part).backgroundColor)).map(part => part.getBoundingClientRect());
    const wraps = bands.some((band, at) => at > 0 && band.top >= middle(bands[at - 1]) && band.top - bands[at - 1].top < 2 * band.height && bands[at - 1].left < band.left);
    return { cut: fades.length > 0, wraps, clear: bands.length > 0 && bands.every(band => fades.every(fade => middle(band) < fade.top || middle(band) > fade.bottom)) };
  }), [dark, light].map(palette => rgb(palette.bands.mark)));
  expect(seen.some(card => card.cut && card.wraps)).toBe(true);
  expect(seen.filter(card => !card.clear)).toEqual([]);
});

test('Home and Quran open the requested verse from the first ayah card', async ({ page }) => {
  for (const [route, field, query] of [['/search', 'ابحث في كل شيء', 'البقرة ٢٥٥'], ['/quran', 'ابحث في علوم القرآن', '٢:٢٥٥'], ['/quran', 'ابحث في علوم القرآن', 'آية الكرسي']]) {
    await open(page, route);
    await page.getByLabel(field).fill(query);
    await page.getByTestId('card').filter({ has: page.getByTestId('ayah-place') }).first().click();
    await expect(page).toHaveURL(/\/mushaf\?.*at=2(%3A|:)255/);
  }
});

test('a Bukhari chapter without a numbered report opens its own chapter from Home', async ({ page }) => {
  await search(page, 'باب العلم قبل القول والعمل');
  await page.getByRole('link', { name: /صحيح البخاري/ }).click();
  await expect(page).toHaveURL(url => url.pathname === '/hadith-kitab' && url.searchParams.get('book') === 'bukhari' && url.searchParams.get('kitab') === '3' && url.searchParams.get('bab') === '9');
});
