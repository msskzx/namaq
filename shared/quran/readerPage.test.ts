import { printedPages } from './quranData';
import { describe, expect, it } from 'vitest';
import surahs from '../data/quran/surahs.json';
import { ayahWords, mushafPages, pageGroups, pageStart, wordPlaces, type MushafPage } from './readerPage';
import { HIZB } from './quranText/ayahWords';

const page = (n: number): MushafPage => printedPages()[n - 1];
const top = (n: number) => surahs.findLast(row => row.page != null && row.page < n)?.number;
const starts = mushafPages(Array.from({ length: 604 }, (_, i) => page(i + 1)));
const words = (key: string) => { const at = starts.get(key)!; return ayahWords(key, page(at), top(at)); };

describe('ayahWords', () => {
  it('reads one ayah from the page it starts on', () => {
    const fatiha = page(1).items.filter(item => 'line' in item).map(item => (item as { line: (string | number)[] }).line);
    expect(words('1:1')).toEqual(fatiha[0].slice(0, 4));
    expect(words('1:3')).toEqual(fatiha[2].slice(0, 2));
    expect(words('1:7')).toEqual([...fatiha[4].slice(3), ...fatiha[5], ...fatiha[6].slice(0, -1)]);
    expect(words('112:1')).toHaveLength(4);
  });

  it('needs no next page: every page opens on an ayah’s first word', () => {
    for (let n = 2; n <= 604; n++) {
      const first = pageGroups(page(n).items, top(n)).find(line => line?.length)![0];
      expect(starts.get(`${first.surah}:${first.ayah}`), `page ${n}`).toBe(n);
    }
  });

  it('starts a page with its first lines and the surah running on it', () => {
    const start = pageStart(page(294), 18);
    expect(start.surah).toBe(18);
    expect(start.words.filter(word => typeof word === 'string').length).toBeGreaterThan(10);
    expect(pageStart(page(293), 17).surah).toBe(17);
    expect(pageStart(page(282), 16).surah).toBe(17);
  });
});

describe('wordPlaces', () => {
  it('counts a word from the start of its ayah, on a line that opens in the middle of one too', () => {
    const wrong = Array.from({ length: 604 }, (_, i) => i + 1).flatMap(n => {
      const lines = pageGroups(page(n).items, top(n));
      const places = wordPlaces(lines);
      return lines.flatMap((line, row) => (line ?? []).filter(({ word }) => word && word !== HIZB).flatMap(group => {
        const key = `${group.surah}:${group.ayah}`;
        return ayahWords(key, page(n), top(n)).filter(word => word !== HIZB)[places.get(group)!] === group.word ? [] : [`page ${n}, row ${row}, ${key}`];
      }));
    });
    expect(wrong).toEqual([]);
  });
});
