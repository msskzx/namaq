import { describe, expect, it } from 'vitest';
import data from '../data/lexicon/mukhtar';
import { isAccusative, isGenitive, markless } from '../quran/normalize';
import { seededRandom } from './feedQuiz';
import { CHOICES, lexiconPluralQuiz, pluralPairs, pluralsIn } from './lexiconPlural';

const ALL = { range: null, filters: {} };
const asked = [1, 2, 3].flatMap(seed => lexiconPluralQuiz.questions(ALL, 'medium', seededRandom(seed)));

describe('plural questions from Mukhtar al-Sihah (owner, 2026-12-07: kept although the root shows the answer)', () => {
  it("quotes one unbroken piece of al-Razi's entry, from the word to the plurals he gives it («وَالْجَمْعُ (أَشْبُلٌ) وَ(أَشْبَالٌ)»), never «(X) جَمْعُ Y», which names X a plural", () => {
    for (const pair of pluralPairs()) {
      expect(data.entries[pair.at][4].includes(pair.quote), pair.quote).toBe(true);
      expect(pair.quote.startsWith(`(${pair.word})`), pair.quote).toBe(true);
      expect(pair.quote.endsWith(pair.other), pair.quote).toBe(true);
      expect(/^\([^()]+\)\s+جمع\s/u.test(markless(pair.quote).bare), pair.quote).toBe(false);
      for (const plural of pluralsIn(pair)) expect(isGenitive(plural), pair.quote).toBe(false);
      expect(isGenitive(pair.word) || isAccusative(pair.word), pair.quote).toBe(false);
      expect(pluralsIn(pair).some(plural => /^ال/u.test(markless(plural).bare)) && !/^ال/u.test(markless(pair.word).bare), pair.quote).toBe(false);
    }
  });

  it('takes as right exactly the plurals al-Razi gives the asked word, and offers as wrong only plurals he gives other words', () => {
    expect(asked.length).toBeGreaterThan(0);
    for (const question of asked) {
      const pair = pluralPairs().find(each => question.key === `LEXICON_PLURAL:${each.at}:${each.word}:${pluralsIn(each)[0]}`)!;
      const own = new Set(pluralsIn(pair));
      expect(question.correctAnswers!.length, question.key).toBeGreaterThan(0);
      expect(question.choices.length, question.key).toBe(CHOICES);
      for (const choice of question.choices) {
        expect(own.has(choice.value), `${question.key}: ${choice.value}`).toBe(question.correctAnswers!.includes(choice.value));
        expect(question.whereOf![choice.value].includes(`(${choice.value})`), `${question.key}: ${choice.value}`).toBe(true);
      }
    }
  });

  it('gives every question its own key', () => {
    const keys = lexiconPluralQuiz.questions(ALL, 'medium', seededRandom(1)).map(question => question.key);
    expect(new Set(keys).size).toBe(keys.length);
  });
});
