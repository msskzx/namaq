import { describe, expect, it } from 'vitest';
import { seededRandom } from './feedQuiz';
import { CHOICE_KINDS } from './kinds';

const everything = { range: null, filters: {} };
const SHORT = 400;
const PLACE_VARIES = new Set(['COMPARE', 'LEXICON_ROOT', 'LEXICON_DEFINITION']);
const choicesOf = (kind: (typeof CHOICE_KINDS)[number], seed: number) =>
  new Map(kind.questions(everything, 'medium', seededRandom(seed), SHORT).map(question => [question.key, question.choices.map(choice => choice.labelArabic).sort()]));

describe('a question keeps its choices, whenever it is asked', () => {
  it.each(CHOICE_KINDS.map(kind => [kind.name, kind] as const))('%s', (_, kind) => {
    const [first, second] = [choicesOf(kind, 1), choicesOf(kind, 2)];
    const both = [...first.keys()].filter(key => second.has(key));
    expect(both.length).toBeGreaterThan(0);
    for (const key of both) expect(second.get(key), key).toEqual(first.get(key));
    if (kind.count(everything) <= SHORT && !PLACE_VARIES.has(kind.id)) expect([...second.keys()].sort()).toEqual([...first.keys()].sort());
  });
});
