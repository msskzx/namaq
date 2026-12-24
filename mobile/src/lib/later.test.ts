import { describe, expect, it } from 'vitest';
import { INTERESTS } from '@shared/interests';
import { LATER_CARDS, LATER_QUIZZES, forPhone, PROPHET_EVENTS } from './later';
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

  it.skipIf(PROPHET_EVENTS)('keep the events of the prophets\' old table off the feed, while the stories and the quiz stay', () => {
    expect(SOLO_KINDS).toContain('PROPHET_STORY');
    expect(INTERESTS.map(forPhone).find(interest => interest.id === 'prophets')).toMatchObject({ cards: ['prophets'], quizzes: ['PROPHET_STORY'] });
  });
});
