import { expect, it } from 'vitest';
import { afterWord, noted, NOTHING_NOTED, type Silence } from './tally';
import type { WordVerdict } from './follower';

const after = (...said: [string, WordVerdict][]) => {
  const { wrong, forgotten } = said.reduce((tally, [word, heard]) => noted(tally, word, heard), NOTHING_NOTED);
  return { wrong: [...wrong], forgotten: [...forgotten] };
};

it('keeps a word said wrong or left out apart from one forgotten in silence', () => {
  expect(after(['1:1:0', 'wrong'], ['1:1:1', 'forgotten'], ['1:1:2', 'skipped'], ['1:1:3', 'right'])).toEqual({ wrong: ['1:1:0', '1:1:2'], forgotten: ['1:1:1'] });
});

it('lets go of a word once it is said right', () => {
  expect(after(['1:1:0', 'wrong'], ['1:1:1', 'forgotten'], ['1:1:0', 'right'], ['1:1:1', 'right'])).toEqual({ wrong: [], forgotten: [] });
});

it('remembers what was there before a silence until he goes on with three right words', () => {
  const kept = (...said: WordVerdict[]) => said.reduce<Silence<number>>((silence, heard, at) => afterWord(silence, heard, () => at), { before: [], rights: 0 }).before;
  expect(kept('right', 'forgotten', 'forgotten', 'wrong', 'right', 'right')).toEqual([1, 2]);
  expect(kept('forgotten', 'right', 'right', 'forgotten', 'right')).toEqual([0, 3]);
  expect(kept('forgotten', 'right', 'right', 'right')).toEqual([]);
});
