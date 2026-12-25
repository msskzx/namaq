import { describe, expect, it } from 'vitest';
import { dayStart, feedBooks, LIST_KINDS, hasBooksCard, hasJuzCard, inMinutes, insertAt, placeLate, prayerSoon, KAHF_HADITH, QURAN_VIRTUES } from './homeFeed';
import { sahihVolume } from '../src/lib/knowledge/domains/hadith';
import { findHadith, type SahihSlug } from './sahih';
import { FEED_CARD_KINDS } from './interests';
import type { PrayerDay } from './prayer';

const at = (hours: number, minutes = 0) => new Date(2026, 10, 18, hours, minutes);
const day: PrayerDay = { fajr: at(6, 1), sunrise: at(7, 40), dhuhr: at(12, 5), asr: at(14, 22), maghrib: at(16, 28), isha: at(18, 12) };

describe('home feed cards', () => {
  it('puts today\'s juz in the first batch and books on every fourth from the second', () => {
    expect([0, 1, 2, 3, 4].filter(hasJuzCard)).toEqual([0]);
    expect([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(hasBooksCard)).toEqual([1, 5, 9]);
  });

  it('lists the books with a فاصلة first, then turns the others by the day', () => {
    const books = ['a', 'b', 'c', 'd', 'e'].map(id => ({ id }));
    const marked = (id: string) => id === 'd';
    expect(feedBooks(books, marked, 0, 3).map(book => book.id)).toEqual(['d', 'a', 'b']);
    expect(feedBooks(books, marked, 1, 3).map(book => book.id)).toEqual(['d', 'b', 'c']);
    expect(feedBooks(books, () => false, 5, 5).map(book => book.id)).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(feedBooks([], marked, 2, 3)).toEqual([]);
  });
});

describe('the feed\'s item lists', () => {
  it('cover every card kind but the pairs and trees, which come by their own ids', () => {
    expect([...LIST_KINDS, 'pair', 'tree'].sort()).toEqual([...FEED_CARD_KINDS].sort());
  });
});

describe('the prayer card', () => {
  it('comes only when the next prayer is at most half an hour away', () => {
    expect(prayerSoon(day, at(14, 4))).toEqual({ key: 'asr', minutes: 18 });
    expect(prayerSoon(day, at(13, 51))).toBeNull();
    expect(prayerSoon(day, at(13, 52))).toEqual({ key: 'asr', minutes: 30 });
    expect(prayerSoon(day, at(7, 30))).toBeNull();
    expect(prayerSoon(day, at(20, 0))).toBeNull();
  });

  it('says the time left in Arabic', () => {
    expect(inMinutes(18)).toBe('بعد ١٨ دقيقة');
    expect(inMinutes(5)).toBe('بعد ٥ دقائق');
    expect(inMinutes(2)).toBe('بعد دقيقتين');
    expect(inMinutes(1)).toBe('بعد دقيقة');
    expect(inMinutes(130)).toBe('بعد ساعتين و١٠ دقائق');
    expect(inMinutes(60)).toBe('بعد ساعة');
    expect(inMinutes(0)).toBe('الآن');
  });

  it('goes in before the first post below the screen, so nothing on screen moves', () => {
    expect(insertAt([0, 400, 900, 1500], 844)).toBe(2);
    expect(insertAt([0, 400], 844)).toBe(2);
    expect(insertAt([900], 844)).toBe(0);
  });

  it('keeps a late card the reader may have seen, and drops one still below the screen once it is no longer wanted', () => {
    const below = (key: string) => key === 'old-below';
    const held = [{ key: 'old-above', after: null }, { key: 'old-below', after: 'x' }, { key: 'kept', after: 'y' }];
    expect(placeLate(held, [{ key: 'kept' }, { key: 'new' }], below, 'z')).toEqual([
      { key: 'old-above', after: null }, { key: 'kept', after: 'y' }, { key: 'new', after: 'z' }]);
  });

});

describe('the feed\'s day', () => {
  it('starts a list at a place of the day', () => {
    expect(dayStart(0, 4, 1)).toBe(0);
    for (let d = 0; d < 30; d++) {
      expect(dayStart(10, d, 2)).toBeGreaterThanOrEqual(0);
      expect(dayStart(10, d, 2)).toBeLessThan(10);
    }
    expect(dayStart(10, 7, 2)).toBe(dayStart(10, 7, 2));
  });
});

describe('the daily hadith on the virtues of the Quran', () => {
  it('has a hadith to draw for every number it walks, none with «صلى الله» lost after the Prophet\'s name', () => {
    const plain = (text: string) => text.replace(/[\u064B-\u0652\u0670]/gu, '');
    const text = (book: SahihSlug) => sahihVolume(book).data;
    const kitab = text(QURAN_VIRTUES.book).kitabs.find(each => each.n === QURAN_VIRTUES.kitab)!.hadith;
    const all = [...kitab, findHadith(text(KAHF_HADITH.book), KAHF_HADITH.n)!.hadith];
    expect(kitab.map(hadith => hadith.n)).toContain(QURAN_VIRTUES.kahf);
    for (const hadith of all) {
      expect(hadith.routes.length, String(hadith.n)).toBeGreaterThan(0);
      for (const route of hadith.routes) expect(plain(route.text), String(hadith.n)).not.toMatch(/رسول الله عليه وسلم/u);
    }
  });
});
