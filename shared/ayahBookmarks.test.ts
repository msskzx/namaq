import { beforeEach, describe, expect, it } from 'vitest';
import { restoreBookmarks, readBookmarks, setBookmarkStorage, toggleBookmark } from './bookmarks';
import { ayahBookmarkOf, isPartSaved, savedMarks, toggleAyahBookmark, togglePartBookmark } from './ayahBookmarks';

const saved = () => savedMarks(readBookmarks());

describe('saving an ayah or a part of it', () => {
  beforeEach(() => {
    const data = new Map<string, string>();
    setBookmarkStorage({ getItem: key => data.get(key) ?? null, setItem: (key, value) => void data.set(key, value) });
  });

  it('undo restores the saved words replaced by a whole ayah without losing another save', () => {
    toggleBookmark({ id: 'ayah:1:2:0-0', text: 'الحمد', href: '/ayah?key=1:2' });
    const before = readBookmarks();
    toggleAyahBookmark('1:2', 'الحمد لله رب العالمين', '/ayah?key=1:2', saved());
    toggleBookmark({ id: 'ayah:1:3', text: 'الرحمن الرحيم', href: '/ayah?key=1:3' });
    restoreBookmarks(before, item => ayahBookmarkOf(item.id)?.ayah === '1:2');
    expect(readBookmarks().map(item => item.id).sort()).toEqual(['ayah:1:2:0-0', 'ayah:1:3']);
  });

  it('reads a whole ayah and a part from their ids', () => {
    expect(ayahBookmarkOf('ayah:2:255')).toEqual({ ayah: '2:255' });
    expect(ayahBookmarkOf('ayah:2:255:3-5')).toEqual({ ayah: '2:255', words: { from: 3, to: 5 } });
    expect(ayahBookmarkOf('compare:7:110|26:35')).toBeNull();
  });

  it('keeps a part apart from the whole ayah', () => {
    toggleBookmark({ id: 'ayah:2:255', text: '', href: '' });
    togglePartBookmark({ key: '2:253', from: 21, to: 25 }, 'ولو شاء الله ما اقتتل', '', saved());
    expect([...saved().ayat]).toEqual(['2:255']);
    expect([...saved().words]).toEqual(['2:253:21', '2:253:22', '2:253:23', '2:253:24', '2:253:25']);
  });

  it('saving a wider part takes in the smaller ones inside it', () => {
    togglePartBookmark({ key: '2:253', from: 22, to: 22 }, 'شاء', '', saved());
    togglePartBookmark({ key: '2:253', from: 21, to: 25 }, 'ولو شاء الله ما اقتتل', '', saved());
    expect(readBookmarks().map(item => item.id)).toEqual(['ayah:2:253:21-25']);
  });

  it('a pick that is all saved takes off every part it touches', () => {
    togglePartBookmark({ key: '2:253', from: 21, to: 25 }, '', '', saved());
    expect(isPartSaved({ key: '2:253', from: 22, to: 23 }, saved())).toBe(true);
    expect(togglePartBookmark({ key: '2:253', from: 22, to: 23 }, '', '', saved())).toBe(false);
    expect(readBookmarks()).toEqual([]);
  });

  it('saving the whole ayah takes in its saved parts, so the ayah is listed once', () => {
    togglePartBookmark({ key: '2:255', from: 0, to: 2 }, 'ٱللَّهُ لَآ إِلَٰهَ', '', saved());
    toggleAyahBookmark('2:255', '', '', saved());
    expect(readBookmarks().map(item => item.id)).toEqual(['ayah:2:255']);
  });

  it('a part of a saved ayah counts as saved, and taking it off takes off the ayah', () => {
    toggleAyahBookmark('2:255', '', '', saved());
    const pick = { key: '2:255', from: 3, to: 4 };
    expect(isPartSaved(pick, saved())).toBe(true);
    expect(togglePartBookmark(pick, '', '', saved())).toBe(false);
    expect(readBookmarks()).toEqual([]);
  });
});
