import { describe, expect, it } from 'vitest';
import { compareBookmarkAyat, compareBookmarkId, isCompareBookmark, savedAs, savedSurahPairs } from './compareBookmarks';

describe('compare bookmarks', () => {
  it('keys a card by its ayah pair and reads the pair back', () => {
    const bookmark = { id: compareBookmarkId('2:154|16:21') };
    expect(isCompareBookmark(bookmark)).toBe(true);
    expect(compareBookmarkAyat(bookmark)).toEqual(['2:154', '16:21']);
    expect(isCompareBookmark({ id: 'tree-1' })).toBe(false);
    expect(compareBookmarkAyat({ id: 'tree-1' })).toEqual([]);
    expect(compareBookmarkAyat({ id: 'compare:junk' })).toEqual([]);
  });
  it('recognises a saved card after verdicts or merging change its range', () => {
    const saved = (...ids: string[]) => ids.map(id => ({ id: compareBookmarkId(id) }));
    expect(savedAs('7:106-125|26:31-50', saved('7:106|26:31'))).toEqual(['compare:7:106|26:31']);
    expect(savedAs('7:106-124|26:31-49', saved('7:106-125|26:31-50'))).toEqual(['compare:7:106-125|26:31-50']);
    expect(savedAs('7:106|26:154', saved('7:106-125|26:31-50'))).toEqual([]);
    expect(savedAs('7:106|26:31', [{ id: 'tree-1' }])).toEqual([]);
    expect(savedAs('x', saved('x'))).toEqual(['compare:x']);
  });
  it('lists the surah pairs that hold a saved card', () => {
    expect([...savedSurahPairs([{ id: 'compare:2:154|16:21' }, { id: 'compare:2:1|16:3' }, { id: 'compare:52:25|68:30' }, { id: 'tree-1' }])]).toEqual(['2:16', '52:68']);
  });
});
