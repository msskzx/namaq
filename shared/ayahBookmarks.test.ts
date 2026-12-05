import { beforeEach, describe, expect, it } from 'vitest';
import { readBookmarks, setBookmarkStorage, toggleBookmark } from './bookmarks';
import { ayahBookmarkOf, isPartSaved, savedMarks, togglePartBookmark } from './ayahBookmarks';

const saved = () => savedMarks(readBookmarks());

describe('saving an ayah or a part of it', () => {
  beforeEach(() => {
    const data = new Map<string, string>();
    setBookmarkStorage({ getItem: key => data.get(key) ?? null, setItem: (key, value) => void data.set(key, value) });
  });

  it('reads a whole ayah and a part from their ids', () => {
    expect(ayahBookmarkOf('ayah:2:255')).toEqual({ ayah: '2:255' });
    expect(ayahBookmarkOf('ayah:2:255:3-5')).toEqual({ ayah: '2:255', words: { from: 3, to: 5 } });
    expect(ayahBookmarkOf('compare:7:110|26:35')).toBeNull();
  });

  it('keeps a part apart from the whole ayah', () => {
    toggleBookmark({ id: 'ayah:2:255', text: '', href: '' });
    togglePartBookmark({ key: '2:253', from: 21, to: 25 }, 'ولو شاء الله ما اقتتل', '', saved().words);
    expect([...saved().ayat]).toEqual(['2:255']);
    expect([...saved().words]).toEqual(['2:253:21', '2:253:22', '2:253:23', '2:253:24', '2:253:25']);
  });

  it('saving a wider part takes in the smaller ones inside it', () => {
    togglePartBookmark({ key: '2:253', from: 22, to: 22 }, 'شاء', '', saved().words);
    togglePartBookmark({ key: '2:253', from: 21, to: 25 }, 'ولو شاء الله ما اقتتل', '', saved().words);
    expect(readBookmarks().map(item => item.id)).toEqual(['ayah:2:253:21-25']);
  });

  it('a pick that is all saved takes off every part it touches', () => {
    togglePartBookmark({ key: '2:253', from: 21, to: 25 }, '', '', saved().words);
    expect(isPartSaved({ key: '2:253', from: 22, to: 23 }, saved().words)).toBe(true);
    expect(togglePartBookmark({ key: '2:253', from: 22, to: 23 }, '', '', saved().words)).toBe(false);
    expect(readBookmarks()).toEqual([]);
  });
});
