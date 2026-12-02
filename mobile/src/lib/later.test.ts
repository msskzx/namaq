import { describe, expect, it } from 'vitest';
import { INTERESTS } from '@shared/interests';
import { LATER_CARDS, LATER_QUIZZES, forPhone } from './later';
import { SOLO_KINDS } from './quiz';

describe('release-2 items stay off the phone', () => {
  it('are still in the shared lists the website reads, so the phone has something to hide', () => {
    for (const kind of LATER_CARDS) expect(INTERESTS.some(interest => interest.cards.includes(kind)), kind).toBe(true);
    for (const kind of LATER_QUIZZES) expect(INTERESTS.some(interest => (interest.quizzes as readonly string[]).includes(kind)), kind).toBe(true);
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
});

describe('on release-2', () => {
  it('the chain card and the chain quiz reach the phone', () => {
    expect(INTERESTS.map(forPhone).some(interest => interest.cards.includes('isnad'))).toBe(true);
    expect(SOLO_KINDS).toContain('HADITH_CHAIN');
  });
});
