import type { Page } from '@playwright/test';
import { expect, loose, named, open, test, type Seed } from './fixtures';
import { cardBookmarkId } from '../../shared/bookmarkKind';

// The people drawings move once, to show how they came to be (owner, 2026-12-22 and 2026-12-23).
const five = 'prophet-muhammad,aisha-bint-abi-bakr,hafsa-bint-umar,abu-bakr-as-siddiq,umar-ibn-al-khattab';
const pair = 'prophet-muhammad,ali-ibn-abi-talib';
const shown = (page: Page) => page.getByTestId('grown-node').evaluateAll(nodes => nodes.map(node => Number(getComputedStyle(node).opacity)));

test('a person added to «شبكة الصلات» leaves the Prophet ﷺ above the others, never the drawing upside down (owner, 2026-12-23)', async ({ page }) => {
  await open(page, `/between?slugs=${five}`);
  const top = async (name: RegExp) => (await page.getByRole('button', { name }).last().boundingBox())!.y;
  await expect.poll(async () => await top(/^رسول الله ﷺ$/) < await top(named('عمر بن الخطاب'))).toBe(true);
  await page.getByRole('button', { name: 'أضف' }).click();
  await page.getByRole('dialog').getByRole('textbox', { name: 'ابحث في التراجم' }).fill('فاطمة بنت محمد');
  await page.getByRole('dialog').getByRole('button', { name: loose(/^فاطمة بنت محمد/) }).first().click();
  await expect(page.getByRole('button', { name: 'إزالة رسول الله ﷺ' })).toBeVisible();
  await expect(page.getByRole('button', { name: named('فاطمة بنت محمد') }).last()).toBeVisible();
  await expect.poll(async () => await top(/^رسول الله ﷺ$/) < await top(named('عمر بن الخطاب'))).toBe(true);
});

test('the nasab builds up from the two people to where they meet, and stays', async ({ page }) => {
  await open(page, `/nasab?slug=${pair}`);
  await expect.poll(async () => { const nodes = await shown(page); return nodes.length > 0 && nodes.every(node => node === 1); }).toBe(true);
});

// Owner, 2026-12-31: with three drawn, taking one off drew the two that stay all over again.
test('taking a person off the nasab leaves the others drawn, and does not build them up again', async ({ page }) => {
  await open(page, '/nasab?slug=prophet-muhammad,abu-bakr-as-siddiq,umar-ibn-al-khattab');
  await expect.poll(async () => { const nodes = await shown(page); return nodes.length > 0 && nodes.every(node => node === 1); }).toBe(true);
  await page.getByRole('button', { name: 'إزالة عمر بن الخطاب' }).click();
  await expect(page.getByRole('link', { name: 'أبو بكر الصديق، عبد الله', exact: true })).toBeVisible();
  await expect(page.getByTestId('grown-node')).toHaveCount(0);
});

test.describe('under Reduce Motion', () => {
  test('the nasab is whole from its first draw', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, `/nasab?slug=${pair}`);
    await expect(page.getByTestId('grown-node').first()).toBeVisible();
    expect((await shown(page)).every(node => node === 1)).toBe(true);
  });
});

test.describe('a drawing card below the screen', () => {
  const card = (kind: string, item: string, i: number) => ({ id: cardBookmarkId(kind, item), text: '', href: '', savedAt: Date.now() - i * 1000 });
  const seed: Seed = { bookmarks: [card('ties', 'az-zubayr-ibn-al-awwam', 0), card('meet', 'prophet-muhammad,abu-bakr-as-siddiq,umar-ibn-al-khattab,uthman-ibn-affan,ali-ibn-abi-talib', 1)] };
  test.use({ seed });
  test('waits for the reader to reach it', async ({ page }) => {
    await open(page, '/library');
    const nodes = page.getByTestId('grown-node');
    await expect(nodes.first()).toBeAttached();
    await page.waitForTimeout(2500);
    expect((await shown(page)).every(node => node === 0)).toBe(true);
    await nodes.last().scrollIntoViewIfNeeded();
    await expect.poll(async () => (await shown(page)).every(node => node === 1)).toBe(true);
  });
});
