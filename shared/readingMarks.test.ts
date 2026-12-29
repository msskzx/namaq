import { beforeEach, describe, expect, it } from 'vitest';
import { readBookmarks, setBookmarkStorage } from './bookmarks';
import { setKeyStorage } from './storage';
import { continuePage, placeAfter, readingPage, readSavedParagraphs, lastBookSpot, readFasilas, setBookFasila, setLastBookSpot, setQuranFasila, toggleSavedParagraph } from './readingMarks';

describe('reading marks', () => {
  beforeEach(() => {
    const data = new Map<string, string>();
    const store = { getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => void data.set(key, value) };
    setKeyStorage(store);
    setBookmarkStorage(store);
  });

  it('keeps the فاصلة apart from the page last open', () => {
    setBookFasila('sadi', { entry: 3, at: 0, part: 1, page: 41 });
    setLastBookSpot('sadi', { entry: 90, at: 120 });
    expect(readFasilas().sadi).toEqual({ entry: 3, at: 0, part: 1, page: 41 });
    expect(lastBookSpot('sadi')).toEqual({ entry: 90, at: 120 });
  });

  it('keeps one فاصلة for the mushaf and one for each book', () => {
    setQuranFasila({ key: '2:5', page: 2 });
    setBookFasila('kashshaf', { entry: 1, at: 0, part: 1, page: 9 });
    setQuranFasila({ key: '3:1', page: 50 });
    expect(readFasilas()).toEqual({ quran: { key: '3:1', page: 50 }, kashshaf: { entry: 1, at: 0, part: 1, page: 9 } });
    setQuranFasila(null);
    setBookFasila('kashshaf', null);
    expect(readFasilas()).toEqual({});
  });

  it('continues reading at the فاصلة, else at the page last open', () => {
    expect(continuePage(readFasilas(), 120)).toEqual({ page: 120, fasila: false });
    setQuranFasila({ key: '18:1', page: 293 });
    expect(continuePage(readFasilas(), 120)).toEqual({ page: 293, fasila: true });
  });

  it('keeps the reading place while the reader memorizes elsewhere, and lets it move again after', () => {
    const memorizing = placeAfter(placeAfter({ page: 574 }, 485, true), 486, true);
    expect(memorizing.page).toBe(486);
    expect(readingPage(memorizing)).toBe(574);
    expect(readingPage(placeAfter(memorizing, 575, false))).toBe(575);
  });

  it('keeps the reading place when the memorizing place is removed, until the page turns', () => {
    const removed = placeAfter({ page: 485, reading: 574 }, 485, false);
    expect(readingPage(removed)).toBe(574);
    expect(readingPage(placeAfter(removed, 485, true))).toBe(574);
    expect(readingPage(placeAfter(removed, 486, false))).toBe(486);
  });

  it('saves a paragraph and lets it go', () => {
    const item = { book: 'sadi' as const, entry: 2, at: 14, part: 1, page: 41, text: 'يخبر تعالى' };
    expect(toggleSavedParagraph(item)).toBe(true);
    expect(readBookmarks().map(saved => saved.text)).toEqual(['يخبر تعالى']);
    expect(readSavedParagraphs()).toEqual([expect.objectContaining({ book: 'sadi', entry: 2, at: 14, part: 1, page: 41 })]);
    expect(toggleSavedParagraph(item)).toBe(false);
    expect(readSavedParagraphs()).toEqual([]);
  });
});
