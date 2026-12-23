import { describe, expect, it } from 'vitest';
import { mukhtarDirectory } from '../lexicon/directory';
import { isAccusative, isGenitive, markless } from '../quran/normalize';
import { seededRandom } from './feedQuiz';
import { PLURALS } from './lexiconScan';
import { CHOICES, lexiconPluralQuiz, pluralPairs, pluralsIn } from './lexiconPlural';

const ALL = { range: null, filters: {} };
const asked = [1, 2, 3].flatMap(seed => lexiconPluralQuiz.questions(ALL, 'medium', seededRandom(seed)));

describe('plural questions from Mukhtar al-Sihah (owner, 2026-12-07: kept although the root shows the answer)', () => {
  it("quotes one unbroken piece of al-Razi's entry, from the word to the plurals he gives it («وَالْجَمْعُ (أَشْبُلٌ) وَ(أَشْبَالٌ)»), never «(X) جَمْعُ Y», which names X a plural", () => {
    for (const pair of pluralPairs()) {
      expect(mukhtarDirectory().entry(pair.at).raw.includes(pair.quote), pair.quote).toBe(true);
      expect(pair.quote.startsWith(`(${pair.word})`), pair.quote).toBe(true);
      expect(pair.quote.endsWith(pair.other), pair.quote).toBe(true);
      for (const plural of pluralsIn(pair)) expect(isGenitive(plural), pair.quote).toBe(false);
      expect(isGenitive(pair.word) || isAccusative(pair.word), pair.quote).toBe(false);
      expect(new Set(pluralsIn(pair).map(plural => /^ال/u.test(markless(plural).bare))).size, pair.quote).toBe(1);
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
      expect(new Set(question.choices.map(choice => /^ال/u.test(markless(choice.value).bare))).size, `${question.key}: the article never singles out the answer`).toBe(1);
    }
  });

  it('gives every question its own key', () => {
    const keys = lexiconPluralQuiz.questions(ALL, 'medium', seededRandom(1)).map(question => question.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('reads «وَجَمْعُهُ» only after the word it belongs to, and stops at the next headword', () => {
    const read = (line: string) => [...line.matchAll(new RegExp(PLURALS, 'gu'))].map(match => [match[1], match[4]]);
    expect(read('(السفن) جمع سفينة')).toEqual([]);
    expect(read('(القوم) وجمعه (أقوام) و(القائم) الواقف')).toEqual([['القوم', '(أقوام)']]);
  });
});
