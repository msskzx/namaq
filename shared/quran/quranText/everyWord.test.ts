import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import surahs from '../../data/quran/surahs.json';
import kashshaf from '../../data/quran/kashshaf';
import { ayahWords, mushafPages, type MushafPage } from '../readerPage';
import { ayahWordsOf, wordsOnly } from './ayahWords';

const ROOT = join(__dirname, '../../..');
const MUSHAF = join(ROOT, 'shared/data/quran/mushaf');
const pages: MushafPage[] = readdirSync(MUSHAF).filter(file => /^\d+\.json$/.test(file)).map(file => Number(file.slice(0, -5))).sort((a, b) => a - b)
  .map(page => JSON.parse(readFileSync(join(MUSHAF, `${page}.json`), 'utf8')));
const tokens = ayahWordsOf(pages);
const keys = Object.keys(tokens);
const startPage = mushafPages(pages);
const surahBefore = (page: number) => surahs.findLast(row => row.page != null && row.page < page)?.number;

const complex = new Map((JSON.parse(readFileSync(join(ROOT, 'data/quran/hafsData_v18.json'), 'utf8')) as { sora: number; aya_no: number; aya_text: string }[])
  .map(row => [`${row.sora}:${row.aya_no}`, row.aya_text.split(/\s+/).slice(0, -1)]));

describe('every ayah against the King Fahd Complex\'s own file', () => {
  it('has the Complex\'s ayat, surah by surah', () => {
    expect(keys.length).toBeGreaterThan(0);
    expect(keys).toEqual([...complex.keys()]);
    expect(surahs.map(row => [row.number, keys.filter(key => key.startsWith(`${row.number}:`)).length])).toEqual(surahs.map(row => [row.number, row.numberOfAyat]));
  });

  it('has every word of every ayah exactly as the Complex writes it, signs and hizb marks too', () => {
    expect(keys.filter(key => JSON.stringify(tokens[key]) !== JSON.stringify(complex.get(key)))).toEqual([]);
  });
});

describe('every ayah as the app and the website read it off the pages', () => {
  it('reads the same words, signs and hizb marks page by page as in one run', () => {
    const differ = keys.filter(key => {
      const read: string[] = [];
      for (let page = startPage.get(key)!; page <= pages.length; page++) {
        const words = ayahWords(key, pages[page - 1], surahBefore(page));
        if (!words.length) break;
        read.push(...words);
      }
      return JSON.stringify(read) !== JSON.stringify(tokens[key]);
    });
    expect(differ).toEqual([]);
  });

  it('holds each ayah whole on the page it starts on, so a copied ayah has all its words', () => {
    const cut = keys.filter(key => JSON.stringify(ayahWords(key, pages[startPage.get(key)! - 1], surahBefore(startPage.get(key)!))) !== JSON.stringify(tokens[key]));
    expect(cut).toEqual([]);
  });

  it('lights only words the ayah has when al-Kashshaf quotes it', () => {
    const lit = kashshaf.entries.flatMap(([surah, , , , , , , spans]) => spans.filter(([, , , ayah, from]) => ayah && from >= 0).map(([, , , ayah, from, to]) => ({ key: `${surah}:${ayah}`, from, to })));
    expect(lit.length).toBeGreaterThan(0);
    expect(lit.filter(({ key, from, to }) => !tokens[key] || from > to || to >= wordsOnly(tokens[key]).length)).toEqual([]);
  });
});
