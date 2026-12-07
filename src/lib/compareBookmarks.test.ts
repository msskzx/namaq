import { describe, expect, it } from 'vitest';
import { bookmarkReferences } from './bookmarkReferences';
import { compareBookmarkAyat, compareBookmarkId, savedAs, savedSurahPairs } from '@shared/compareBookmarks';

describe('compare bookmarks', () => {
  it('reads a range card as the first and last ayah of each side', () => {
    expect(compareBookmarkAyat({ id: compareBookmarkId('7:106-125|26:31-50') })).toEqual(['7:106', '7:125', '26:31', '26:50']);
    expect([...savedSurahPairs([{ id: 'compare:7:106-125|26:31-50' }])]).toEqual(['7:26']);
    expect(bookmarkReferences({ id: 'compare:7:106-125|26:31-50', href: '/quran/compare?a=7&b=26#c' }, {})).toEqual([{ surah: 7, ayat: [106, 125], range: true }, { surah: 26, ayat: [31, 50], range: true }]);
  });

  it('reads an ayah with several partners, and matches only the ayat it holds', () => {
    expect(compareBookmarkAyat({ id: 'compare:10:72|26:109,127' })).toEqual(['10:72', '26:109', '26:127']);
    const saved = [{ id: 'compare:10:72|26:109,127,145' }];
    expect(savedAs('10:72|26:127', saved)).toEqual(['compare:10:72|26:109,127,145']);
    expect(savedAs('10:72|26:120', saved)).toEqual([]);
    expect(bookmarkReferences({ id: saved[0].id, href: '/quran/compare?a=10&b=26#c' }, {})).toEqual([{ surah: 10, ayat: [72] }, { surah: 26, ayat: [109, 127, 145] }]);
  });

  it('gives a saved card its two ayat as homepage references', () => {
    const bookmark = { id: 'compare:2:154|16:21', href: '/quran/compare?a=2&b=16#c-2-154-16-21' };
    expect(bookmarkReferences(bookmark, {})).toEqual([{ surah: 2, ayat: [154] }, { surah: 16, ayat: [21] }]);
  });
});
