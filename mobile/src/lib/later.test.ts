import { describe, expect, it } from 'vitest';
import { INTERESTS } from '@shared/interests';
import type { AppHadith } from '@shared/hadith';
import units from '@shared/data/hadith/units.json';
import { LATER_BOOKS, LATER_CARDS, LATER_QUIZZES, forPhone, nowPage, phoneHadith } from './later';
import { TOUR_STEPS } from './tour';
import { SOLO_KINDS } from './quiz';

describe('release-2 items stay off the phone', () => {
  it('are still in the shared lists the website reads, so the phone has something to hide', () => {
    expect(INTERESTS.some(interest => interest.cards.some(kind => LATER_CARDS.includes(kind)))).toBe(true);
    expect(INTERESTS.some(interest => interest.quizzes.some(kind => (LATER_QUIZZES as readonly string[]).includes(kind)))).toBe(true);
  });

  it('leave no interest with a later card or quiz once it reaches the phone', () => {
    for (const interest of INTERESTS.map(forPhone)) {
      expect(interest.cards.filter(kind => LATER_CARDS.includes(kind)), interest.id).toEqual([]);
      expect(interest.quizzes.filter(kind => (LATER_QUIZZES as readonly string[]).includes(kind)), interest.id).toEqual([]);
    }
  });

  it('are never offered as a quiz to play alone', () => {
    for (const kind of LATER_QUIZZES) expect(SOLO_KINDS).not.toContain(kind);
  });

  it('leave no hadith unit of a later book, and no link or quote into one, on the phone', () => {
    const shared = units as AppHadith;
    for (const book of LATER_BOOKS) expect(shared.units.some(unit => unit.book === book), book).toBe(true);
    const phone = phoneHadith(shared);
    const ids = new Set(phone.units.map(unit => unit.id));
    for (const unit of phone.units) {
      expect(LATER_BOOKS, unit.id).not.toContain(unit.book);
      for (const item of [...unit.explains, ...unit.explainedBy, ...unit.sameEvent]) expect(ids.has(item.unit), unit.id).toBe(true);
      for (const item of unit.sameEvent) expect(LATER_BOOKS, unit.id).not.toContain(item.source);
    }
  });

  it.skipIf(nowPage('/prophets'))('keep the prophet stories page out of the first-launch tour and its feed cards off, while its quiz stays', () => {
    expect(TOUR_STEPS).not.toContain('timeline');
    expect(SOLO_KINDS).toContain('PROPHET_STORY');
    expect(INTERESTS.map(forPhone).find(interest => interest.id === 'prophets')).toMatchObject({ cards: [], quizzes: ['PROPHET_STORY'] });
  });
});
