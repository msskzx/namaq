// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { continueAfter, markFeedSeen, markShown, readFeedSeen, readOpened, readShown, hasSavedCard, savedOfSlot, backToVisit, freshPicks, growPicks, growingPicks, isFresh, leftVisit, newVisit, partsInTurn, visitStart } from './feedSeen';

describe('feed seen', () => {
  const items = ['a', 'b', 'c', 'd', 'e'];
  const pick = (offset: number) => items[offset % items.length];
  const id = (item: string) => item;

  it('skips what was shown before this visit, keeps what this visit showed', () => {
    expect(freshPicks(pick, id, { a: 9, b: 10 }, 3, { since: 10 })).toEqual(['b', 'c', 'd']);
    expect(isFresh({ a: 9 }, 'a', 10)).toBe(false);
    expect(isFresh({ a: 10 }, 'a', 10)).toBe(true);
    expect(isFresh({}, 'a')).toBe(true);
  });

  it('starts over with seen ones when nothing new is left', () => {
    const seen = Object.fromEntries(items.map(item => [item, 1]));
    expect(freshPicks(pick, id, seen, 2, { since: 10 })).toEqual(['a', 'b']);
    expect(freshPicks(pick, id, { ...seen, e: 10 }, 2, { since: 10 })).toEqual(['e', 'a']);
  });

  it('puts preferred fresh items first', () => {
    expect(freshPicks(pick, id, { c: 1 }, 3, { since: 10, prefer: item => item === 'c' || item === 'd' })).toEqual(['d', 'a', 'b']);
  });

  it('looks past the first 60 when the feed has grown longer, never stopping', () => {
    const many = (offset: number) => (offset < 500 ? `x${offset}` : undefined);
    expect(freshPicks(many, id, {}, 200)).toHaveLength(200);
  });

  it('keeps the cards already given in place as the feed grows', () => {
    const near = (offset: number) => ['a', 'b', 'x', 'y', 'c'][offset];
    const holder = { list: [] as string[] };
    const prefer = (item: string) => item === 'c';
    expect(growingPicks(holder, [1], near, id, {}, 2, { tries: 2, prefer })).toEqual(['a', 'b']);
    expect(growingPicks(holder, [1], near, id, {}, 3, { tries: 5, prefer })).toEqual(['a', 'b', 'c']);
    expect(growingPicks(holder, [2], near, id, {}, 3, { tries: 5, prefer })).toEqual(['c', 'a', 'b']);
  });

  it('grows a new pick from the last one without changing the last one', () => {
    const near = (offset: number) => ['a', 'b', 'x', 'y', 'c'][offset];
    const prefer = (item: string) => item === 'c';
    const first = growPicks<string>(undefined, [1], near, id, {}, 2, { tries: 2, prefer });
    const grown = growPicks(first, [1], near, id, {}, 3, { tries: 5, prefer });
    const reset = growPicks(grown, [2], near, id, {}, 3, { tries: 5, prefer });
    expect([first.list, grown.list, reset.list]).toEqual([['a', 'b'], ['a', 'b', 'c'], ['c', 'a', 'b']]);
  });

  it('takes an item that is the number 0', () => {
    expect(freshPicks(offset => (offset < 3 ? offset : undefined), String, {}, 2)).toEqual([0, 1]);
  });

  it('never repeats an item', () => {
    expect(freshPicks(pick, id, {}, 9, { since: 10, tries: 12 })).toEqual(items);
  });

  it('skips an item seen in an earlier visit when called with only a count, as the feeds call it', () => {
    expect(freshPicks(pick, id, { a: visitStart() - 1 }, 2)).toEqual(['b', 'c']);
  });

  it('a refresh starts a new visit, so the cards it showed give way to unseen ones', () => {
    const shownAt = visitStart() + 1000;
    newVisit(shownAt + 1000);
    expect(visitStart()).toBe(shownAt + 1000);
    expect(freshPicks(pick, id, { a: shownAt, b: shownAt }, 2)).toEqual(['c', 'd']);
  });

  it('starts a new visit only after a long time away', () => {
    const start = visitStart();
    leftVisit(start + 1000);
    backToVisit(start + 2000);
    expect(visitStart()).toBe(start);
    leftVisit(start + 3000);
    backToVisit(start + 3000 + 31 * 60_000);
    expect(visitStart()).toBe(start + 3000 + 31 * 60_000);
  });
});

describe('saved cards in the feed', () => {
  const items = [{ id: 'a', savedAt: 1 }, { id: 'b', savedAt: 3 }, { id: 'c', savedAt: 2 }];
  it('come in every other batch from the third', () => {
    expect([0, 1, 2, 3, 4].map(hasSavedCard)).toEqual([false, false, true, false, true]);
    expect(savedOfSlot(items, 10, 1)).toBeUndefined();
    expect(savedOfSlot([], 10, 2)).toBeUndefined();
  });
  it('take each saved item once, newest first, starting further on each day', () => {
    expect([2, 4, 6, 8].map(slot => savedOfSlot(items, 0, slot)?.id)).toEqual(['b', 'c', 'a', undefined]);
    expect([2, 4, 6].map(slot => savedOfSlot(items, 1, slot)?.id)).toEqual(['c', 'a', 'b']);
  });
});

describe('what the feed remembers', () => {
  beforeEach(() => localStorage.clear());

  it('goes round a finished list from the item seen longest ago, so an opened story does not lead every day', () => {
    const list = ['a', 'b', 'c'];
    const firstOf = (now: number) => {
      newVisit(now);
      const [first] = freshPicks(offset => list[offset % list.length], item => item, readFeedSeen(), 1, { tries: list.length });
      markFeedSeen([first], now);
      return first;
    };
    expect([10, 20, 30, 40, 50, 60].map(firstOf)).toEqual(['a', 'b', 'c', 'a', 'b', 'c']);
  });

  it('brings a hadith of every book of a Sahih before a second one of any, and nothing twice until all have been seen', () => {
    const books = [['a1', 'a2', 'a3', 'a4', 'a5'], ['b1'], ['c1', 'c2']];
    const id = (item: string) => item;
    const shown: string[] = [];
    for (let visit = 1; visit <= books.flat().length; visit++) {
      newVisit(visit * 10);
      const pick = () => partsInTurn(books, id, readFeedSeen(), { mix: visit })[0];
      const first = pick();
      markFeedSeen([first], visit * 10);
      expect(pick()).toBe(first);
      shown.push(first);
    }
    expect(new Set(shown.slice(0, books.length).map(item => item[0])).size).toBe(books.length);
    expect([...shown].sort()).toEqual(books.flat().sort());
  });

  it('mixes the books that waited equally by the day, so neighbours in a Sahih do not follow each other', () => {
    const books = Array.from({ length: 97 }, (_, at) => [at]);
    const days = Array.from({ length: 30 }, (_, day) => partsInTurn(books, String, {}, { mix: 20000 + day }).slice(0, 4));
    const neighbours = days.filter(cards => cards.some((book, i) => i > 0 && Math.abs(book - cards[i - 1]) === 1));
    expect(new Set(days.map(cards => cards[0])).size).toBeGreaterThan(1);
    expect(neighbours.length).toBeLessThan(days.length / 3);
  });

  it('keeps when each kind was last shown', () => {
    markShown(['tafsir', 'SIRA'], 5);
    markShown(['tafsir'], 9);
    expect(readShown()).toEqual({ tafsir: 9, SIRA: 5 });
  });

  it('keeps the last story opened of each kind, and reads a broken store as empty', () => {
    continueAfter('sira', 'hijra');
    continueAfter('sira', 'badr');
    continueAfter('prophets', 'yusuf');
    expect(readOpened()).toEqual({ sira: 'badr', prophets: 'yusuf' });
    localStorage.setItem('feed-opened', '[oops');
    expect(readOpened()).toEqual({});
  });
});
