import { readFile } from 'node:fs/promises';
import type { Page } from '@playwright/test';
import { surahName } from '../../shared/quran/surahNames';
import { drawnScene } from '../../shared/scenes/drawn';
import { expect, longPress, named, open, test } from './fixtures';

// The picture is drawn off the page only until it is captured, so its words are kept as they appear.
async function sharedText(page: Page, label: string) {
  await page.evaluate(() => {
    const seen: string[] = [];
    (window as unknown as { pictureText: string[] }).pictureText = seen;
    new MutationObserver(() => {
      const text = document.querySelector<HTMLElement>('[data-testid="share-picture"]')?.innerText;
      if (text) seen.push(text);
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  });
  await page.getByRole('button', { name: label, exact: true }).first().click();
  await expect(page.getByRole('button', { name: 'شارك كصورة' })).toBeEnabled({ timeout: 20_000 });
  return page.evaluate(() => (window as unknown as { pictureText: string[] }).pictureText.join('\n'));
}

// Nothing in a picture can be tapped, so the band over an ayah names its place without «اقرأ».
test('a shared oath names its ayah and leaves out «اقرأ»', async ({ page }) => {
  await open(page, '/oaths');
  const band = page.getByTestId('ayah-place').first();
  await expect(band).toContainText('اقرأ');
  const place = (await band.getByRole('heading').innerText()).trim();
  const text = await sharedText(page, `شارك ${place}`);
  expect(text).toContain(place);
  expect(text).not.toContain('اقرأ');
});

// A picture cannot be scrolled or filtered: it shows every place of the tie picked on the page, under its name.
test('a shared map of a person shows all the places of the tie picked, and no filters', async ({ page }) => {
  await open(page, '/person?slug=bilal-ibn-rabah');
  await page.getByRole('radio', { name: 'دُفن في' }).click();
  const text = await sharedText(page, 'شارك أماكنه');
  for (const word of ['دُفن في', 'باب الأربعين', 'باب الصغير', 'باب كيسان', 'داريا']) expect(text).toContain(word);
  expect(text).not.toContain('الكل');
});

async function copiedText(page: Page, share: string) {
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.getByRole('button', { name: share, exact: true }).first().click();
  await page.getByRole('button', { name: 'انسخ النص', exact: true }).click();
  await expect(page.getByText('نُسخ النص')).toBeVisible();
  const text = await page.evaluate(() => navigator.clipboard.readText());
  await page.getByRole('button', { name: 'إلغاء' }).click();
  return text;
}

// The owner could not copy a hadith from its share sheet: what is copied is the hadith as its page shows it, then its book.
test('«انسخ» in the share sheet copies the hadith the page shows, then its book', async ({ page }) => {
  await open(page, '/hadith-sahih?book=bukhari&n=1');
  const [words, ...books] = (await copiedText(page, 'شارك صحيح البخاري ١')).split('\n\n');
  await expect(page.getByText(words, { exact: true }).first()).toBeVisible();
  expect(books.join()).toContain('صحيح البخاري، رقم ١');
});

// The copy once named al-Dhahabi's book and left out his words, which the card draws beside the two Sahihs' hadiths.
test('«انسخ» on the virtues of a person copies the reports of the Siyar with the hadiths', async ({ page }) => {
  await open(page, '/person?slug=abu-bakr-as-siddiq');
  const text = await copiedText(page, 'شارك مناقبه');
  expect(text.split('\n\n')[0]).toMatch(named('أبو بكر الصديق'));
  for (const words of ['أول من آمن من الرجال', 'أبو بكر سيدنا وخيرنا']) expect(text).toContain(words);
});

// Two printed pages of a long life stand for it: a copy cut there says so, and cites those two pages alone.
test('«انسخ» on a life in the Siyar marks where it is cut and cites only the pages copied', async ({ page }) => {
  await open(page, '/person?slug=abu-bakr-as-siddiq');
  const [, words, books] = (await copiedText(page, 'شارك ترجمته')).split('\n\n');
  expect(words.endsWith('…')).toBe(true);
  expect(books).toMatch(/٧–٨$/);
});

// Owner, 2026-12-28: a paragraph of a book was shared as bare text. It is a picture of its book now, and its words are copied once, with their page.
test('a paragraph held in the book reader is shared as a 4:5 picture and copied whole with its page', async ({ page }) => {
  await open(page, '/book?id=sadi&entry=1&at=0');
  const paragraph = page.getByText(/^تقدم الكلام/).first();
  const shown = (await paragraph.innerText()).trim();
  const tools = page.getByRole('toolbar', { name: 'أزرار الفقرة' });
  await expect(async () => {
    await longPress(page, paragraph);
    await expect(tools).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 15_000 });
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await tools.getByRole('button', { name: 'شارك' }).click();
  await expect(page.getByRole('button', { name: 'شارك هذه الصورة' })).toBeEnabled({ timeout: 20_000 });
  const picture = page.getByRole('img', { name: /^الصورة ١ من/ });
  const box = (await picture.boundingBox())!;
  expect(box.height / box.width).toBeCloseTo(5 / 4, 1);
  await page.getByRole('button', { name: 'انسخ النص', exact: true }).click();
  await expect(page.getByText('نُسخ النص')).toBeVisible();
  const [words, place, ...rest] = (await page.evaluate(() => navigator.clipboard.readText())).split('\n\n');
  expect(words).toBe(shown);
  expect(place).toMatch(/^تيسير الكريم الرحمن، ص [٠-٩]+$/);
  expect(rest).toEqual([]);
});

const pngSize = (file: Buffer) => ({ width: file.readUInt32BE(16), height: file.readUInt32BE(20) });

// Owner, 2026-12-27: a shared scene was its cover without the story. Now every page is saved, once even if asked twice, or the page being read is shared alone.
test('a drawn scene saves every page as a 9:16 picture, shares one page alone, and copies its text', async ({ page }) => {
  const files: Promise<Buffer>[] = [];
  page.on('download', download => files.push(download.path().then(path => readFile(path))));
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await open(page, '/scene?id=hashr');
  const pages = drawnScene('hashr')!.pages.length;
  const pick = async (choice: string) => {
    await page.getByRole('button', { name: /^شارك مشهد/ }).last().click();
    await page.getByRole('button', { name: choice, exact: true }).click();
  };
  await pick('احفظ المشهد كله صورًا في الجهاز');
  await pick('احفظ المشهد كله صورًا في الجهاز');
  await expect(page.getByText(/^حُفظت الصور في الجهاز/)).toBeVisible({ timeout: 40_000 });
  expect(files).toHaveLength(pages);
  await pick('شارك هذه الصفحة صورةً');
  await expect.poll(() => files.length, { timeout: 20_000 }).toBe(pages + 1);
  for (const file of await Promise.all(files)) {
    const { width, height } = pngSize(file);
    expect(Math.abs(width / height - 9 / 16)).toBeLessThan(0.005);
  }
  await pick('انسخ النص');
  await expect(page.getByText('نُسخ النص')).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(surahName(59));
});
