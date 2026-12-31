// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { FEED_QUIZ_KINDS } from './quiz/feedQuiz';
import { ALL_ITEMS, activeInterests, FEED_CARD_KINDS, FIRST_ITEMS, FIRST_PICKS, INTERESTS, interestOf, mostVisualFirst, narrowedInterests, pickedInterests, pickedItems, SECTIONS, restoredInterest, surpriseMe, toggledInterest, toggledItem, UNPLACED_QUIZ_KINDS, withItems, withoutItems } from './interests';

describe('interests', () => {
  beforeEach(() => localStorage.clear());

  it('places every feed card and question kind under exactly one interest', () => {
    expect(UNPLACED_QUIZ_KINDS).toEqual([]);
    for (const kind of [...FEED_CARD_KINDS, ...FEED_QUIZ_KINDS]) {
      const owners = INTERESTS.filter(interest => (interest.cards as readonly string[]).includes(kind) || (interest.quizzes as readonly string[]).includes(kind));
      expect(owners.map(interest => interest.id), kind).toHaveLength(1);
      expect(interestOf(kind)).toBe(owners[0]);
    }
  });

  it('gives each interest a known section and something to show', () => {
    const sections = new Set(SECTIONS.map(section => section.id));
    for (const interest of INTERESTS) {
      expect(sections.has(interest.section)).toBe(true);
      expect(interest.cards.length + interest.quizzes.length).toBeGreaterThan(0);
    }
    expect(new Set(INTERESTS.map(interest => interest.id)).size).toBe(INTERESTS.length);
  });

  it('gives every interest a place in Home\'s row, the scenes first', () => {
    const row = mostVisualFirst(INTERESTS).map(interest => interest.id);
    expect([...row].sort()).toEqual(INTERESTS.map(interest => interest.id).sort());
    expect(row[0]).toBe('scenes');
  });

  it('keeps the picks in the list\'s order, drops unknown ids, and none picked means all', () => {
    expect(pickedInterests.read()).toEqual([]);
    pickedInterests.write(['sira', 'tafsir', 'nothing']);
    expect(pickedInterests.read()).toEqual(['tafsir', 'sira']);
    expect(toggledInterest(['tafsir', 'sira'], 'sira')).toEqual(['tafsir']);
    expect(toggledInterest(['tafsir'], 'irab')).toEqual(['tafsir', 'irab']);
    expect(restoredInterest(['tafsir'], 'hadith')).toEqual(['tafsir', 'hadith']);
    expect(restoredInterest(['tafsir', 'hadith'], 'hadith')).toEqual(['tafsir', 'hadith']);
    expect(activeInterests([]).length).toBe(INTERESTS.length);
    expect(activeInterests(['irab']).map(interest => interest.id)).toEqual(['irab']);
    const others = (interest: (typeof INTERESTS)[number]) => interest.id !== 'prophets';
    expect(activeInterests(['prophets'], others).length).toBe(INTERESTS.filter(others).length);
  });

  it('starts with the first picks, keeps picks in one order, and drops kinds it does not know', () => {
    expect(pickedItems.read()).toEqual(FIRST_ITEMS);
    expect(FIRST_ITEMS.length).toBeGreaterThan(0);
    expect(FIRST_ITEMS.length).toBeLessThan(Object.keys(FIRST_PICKS).length);
    pickedItems.write(['SIRA', 'pair', 'nothing' as never]);
    expect(pickedItems.read()).toEqual(['pair', 'SIRA']);
    pickedItems.write([]);
    expect(pickedItems.read()).toEqual([]);
  });

  it('shows of each interest only its picked cards and questions, everything when nothing is picked, and no science when only «كل يوم» is', () => {
    const shown = narrowedInterests(['pair', 'SIRA']);
    expect(shown.map(interest => [interest.id, interest.cards, interest.quizzes])).toEqual([['mutashabih', ['pair'], []], ['sira', [], ['SIRA']]]);
    expect(narrowedInterests([]).length).toBe(INTERESTS.length);
    expect(narrowedInterests(['juz', 'continue'])).toEqual([]);
    expect(withoutItems(['pair', 'tree', 'SIRA'], ['pair', 'tree'])).toEqual(['SIRA']);
    expect(withItems(['SIRA'], ['SIRA', 'pair'])).toEqual(['SIRA', 'pair']);
  });

  it('reads an empty pick list as everything, so taking one out leaves all the rest', () => {
    expect(withoutItems([], ['pair'])).toEqual(ALL_ITEMS.filter(kind => kind !== 'pair'));
    expect(toggledItem([], 'pair')).toEqual(ALL_ITEMS.filter(kind => kind !== 'pair'));
    expect(toggledItem(['SIRA'], 'pair')).toEqual(['SIRA', 'pair']);
    expect(toggledItem(['SIRA', 'pair'], 'pair')).toEqual(['SIRA']);
  });

  it('has «فاجئني» on until it is turned off', () => {
    expect(surpriseMe.read()).toBe(true);
    surpriseMe.write(false);
    expect(surpriseMe.read()).toBe(false);
  });
});
