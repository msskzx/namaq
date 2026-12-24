import fs from 'node:fs';
import path from 'node:path';
import { expect, it } from 'vitest';
import { hadithText } from '@/lib/catalog/sahihText';
import { AYAT, HADITH, STOPS_EARLY } from './texts.mjs';

const read = (file: string) => fs.readFileSync(path.join(__dirname, file), 'utf8');
const spaced = (texts: string[]) => texts.join(' ').replace(/\s+/g, ' ').trim();
const textOf = (story: string): { pages: string[]; meanings: Record<number, [string, string][]> } =>
  new Function(`${read(`${story}/text.js`)}; return { pages: TEXT, meanings: typeof MEANINGS === 'undefined' ? {} : MEANINGS };`)();

it('knows the source of every story', () => {
  const stories = fs.readdirSync(__dirname).filter(name => fs.existsSync(path.join(__dirname, name, 'text.js')));
  expect(stories.length).toBeGreaterThan(0);
  expect(stories.sort()).toEqual([...Object.keys(AYAT), ...Object.keys(HADITH)].sort());
});

it.each(Object.entries(AYAT))('%s has the words of the mushaf', (story, [surah, from, to]) => {
  const mushaf: { sora: number; aya_no: number; aya_text: string }[] = JSON.parse(read('../../data/quran/hafsData_v18.json'));
  const { pages, meanings } = textOf(story);
  const ayat = mushaf.filter(ayah => ayah.sora === surah && ayah.aya_no >= from && ayah.aya_no <= to);
  expect(spaced(pages)).toBe(spaced(ayat.map(ayah => ayah.aya_text)));
  for (const [page, list] of Object.entries(meanings))
    for (const [phrase] of list) expect(` ${spaced([pages[Number(page)]])} `, `${story}, page ${page}`).toContain(` ${phrase} `);
});

it.each(Object.entries(HADITH))('%s has the words of the hadith', (story, [book, number]) => {
  const told = spaced(textOf(story).pages);
  const printed = spaced([hadithText(book as 'bukhari' | 'muslim', number)]);
  expect(STOPS_EARLY.includes(story) ? printed.slice(0, told.length) : printed).toBe(told);
});
