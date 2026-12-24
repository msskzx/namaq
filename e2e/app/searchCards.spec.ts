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

// Owner, 2026-12-24 (#1824): a long ayah shows a few lines of itself in the results, fading where it goes on, and the
// word searched for is never in a faded line.
test('a long ayah is cut short in the results with its marked word in a clear line', async ({ page }) => {
  await search(page, 'المسجد الحرام');
  await page.getByRole('button', { name: 'الآيات: عرض الكل' }).click();
  const cards = page.getByTestId('card').filter({ has: page.getByTestId('ayah-place') });
  await expect(cards.first()).toBeVisible();
  const seen = await cards.evaluateAll((all, marks) => all.map(card => {
    const middle = (box: DOMRect) => (box.top + box.bottom) / 2;
    const parts = [...card.querySelectorAll('*')];
    const fades = parts.filter(part => part.tagName === 'svg' && part.querySelector('linearGradient')).map(part => part.getBoundingClientRect());
    const [first, second] = parts.filter(part => marks.includes(getComputedStyle(part).backgroundColor)).map(part => part.getBoundingClientRect());
    const wraps = !!second && second.top >= middle(first) && second.top - first.top < 1.5 * second.height + first.height && first.left < second.left;
    const phrase = [first, ...(wraps ? [second] : [])].filter(Boolean);
    return { cut: fades.length > 0, wraps, clear: phrase.length > 0 && phrase.every(band => fades.every(fade => middle(band) < fade.top || middle(band) > fade.bottom)) };
  }), [dark, light].map(palette => rgb(palette.bands.mark)));
  expect(seen.some(card => card.cut)).toBe(true);
  expect(seen.some(card => card.wraps)).toBe(true);
  expect(seen.filter(card => !card.clear)).toEqual([]);
});
