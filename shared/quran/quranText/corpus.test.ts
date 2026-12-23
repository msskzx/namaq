import { branchData, printedPages } from '../phoneQuran';
import { describe, expect, it } from 'vitest';
import corpus from './corpus';
import surahRows from '../../data/quran/surahs.json';
import { ayahWords, mushafPages } from '../readerPage';
import { wordsOnly } from './ayahWords';

const data = branchData();
const MUSHAF = printedPages();

describe('the trees with their words from the pages', () => {
  it('titles a subtree with as many words as its path holds, across an ayah end when the path runs on', () => {
    const stored = (data.subtrees as { id: string; length: number }[]);
    expect(corpus.subtrees.filter((subtree, i) => subtree.text.split(' ').length !== stored[i].length).map(subtree => subtree.id)).toEqual([]);
    expect(corpus.subtrees.find(subtree => subtree.id === 'الله غفور رحيم ۝ يايها')!.text.normalize('NFC')).toBe('ٱللَّهَ غَفُورٞ رَّحِيمٞ ۝ يَٰٓأَيُّهَا'.normalize('NFC'));
  });

  it('gives no two subtrees of a tree the same title', () => {
    const titles = corpus.subtrees.map(subtree => `${subtree.parent}|${subtree.text}`);
    expect(titles.filter((title, i) => titles.indexOf(title) !== i)).toEqual([]);
  });
});

describe('the ayat with their words from the pages', () => {
  it('holds every ayah with the words the reader takes off its pages, so lists built from the corpus match the app (#1490)', () => {
    const starts = mushafPages(MUSHAF);
    const before = (page: number) => surahRows.findLast(row => row.page != null && row.page < page)?.number;
    const offPages = (key: string) => {
      const found: string[] = [];
      for (let page = starts.get(key)!; page <= MUSHAF.length; page++) {
        const words = ayahWords(key, MUSHAF[page - 1], before(page));
        if (!words.length) break;
        found.push(...words);
      }
      return wordsOnly(found);
    };
    expect(corpus.ayat.map(ayah => ayah.key)).toEqual([...starts.keys()]);
    expect(corpus.ayat.filter(ayah => ayah.words.join(' ') !== offPages(ayah.key).join(' ')).map(ayah => ayah.key)).toEqual([]);
  });
});
