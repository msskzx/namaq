import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import trees from './corpus';
import type { MushafPage } from '../readerPage';
import { ayahWordsOf, corpusWordsAt, HIZB, keptSign, pageWordsAt, SAJDA, signAlone, SPLITS, wordsOnly } from './ayahWords';

const pages: MushafPage[] = Array.from({ length: 604 }, (_, at) => JSON.parse(readFileSync(join(__dirname, `../../data/quran/mushaf/${at + 1}.json`), 'utf8')));
const words = ayahWordsOf(pages);
const LETTER = /[ء-يٱ]/;

describe('ayah words from the Madina pages', () => {
  it('holds every ayah of the Quran', () => {
    expect(Object.keys(words)).toHaveLength(6236);
  });

  it('keeps every sign the page prints: 15 sajdas on their words, waqf signs on theirs, hizb marks as their own tokens', () => {
    const all = Object.values(words).flat();
    expect(all.filter(token => token.includes('۩'))).toHaveLength(15);
    expect(words['27:26'].at(-1)).toBe('ٱلۡعَظِيمِ۩');
    expect(words['2:181'][9].endsWith('\u06DA')).toBe(true);
    expect(all.filter(token => token === HIZB).length).toBe(pages.flatMap(page => page.items).flatMap(item => ('line' in item ? item.line : [])).filter(token => token === HIZB).length);
    expect(all.filter(token => token !== HIZB && !LETTER.test(token))).toEqual([]);
  });

  it('parts the sajda and waqf signs from the end of their word so recite mode keeps them showing, every letter kept (owner 2026-12-05)', () => {
    const all = Object.values(words).flat().filter(token => token !== HIZB);
    const parts = all.map(keptSign);
    expect(parts.map(({ word, sign }) => word + sign)).toEqual(all);
    expect(parts.filter(({ word }) => /[\u06D6-\u06DC\u06E9]$/.test(word))).toEqual([]);
    const sajdas = all.filter(token => token.includes(SAJDA));
    expect(sajdas.length).toBeGreaterThan(0);
    expect(sajdas.filter(token => !keptSign(token).sign.endsWith(SAJDA))).toEqual([]);
    expect(keptSign(words['2:181'][9]).sign).toBe('\u06DA');
    expect(keptSign('أول')).toEqual({ word: 'أول', sign: '' });
  });

  it('gives a waqf sign drawn without its word a no-break space to sit on, so no dotted circle shows; the sajda stands alone', () => {
    expect(signAlone('\u06DA')).toBe('\u00A0\u06DA');
    expect(signAlone(SAJDA)).toBe(SAJDA);
  });

  it('is where the trees take their words: every ayah of trees.json holds the page\'s words, signs and all', () => {
    const ayat = (trees as { ayat: { key: string; words: string[] }[] }).ayat;
    expect(ayat.filter(ayah => JSON.stringify(ayah.words) !== JSON.stringify(wordsOnly(words[ayah.key]))).map(ayah => ayah.key)).toEqual([]);
  });

  it('gives each corpus word to exactly one page word where the two split an ayah differently', () => {
    for (const [key, rows] of Object.entries(SPLITS)) {
      const pageCount = wordsOnly(words[key]).length;
      const given = Array.from({ length: pageCount }, (_, at) => corpusWordsAt(key, at)).flat();
      expect(given, key).toEqual(rows.map((_, old) => old));
      expect(new Set(rows.flatMap((_, old) => pageWordsAt(key, old))).size, key).toBe(pageCount);
    }
  });
});
