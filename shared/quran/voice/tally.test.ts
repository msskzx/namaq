import { expect, it } from 'vitest';
import { noted, NOTHING_NOTED } from './tally';
import type { WordVerdict } from './follower';

const after = (...said: [string, WordVerdict][]) => {
  const { wrong, forgotten } = said.reduce((tally, [word, heard]) => noted(tally, word, heard), NOTHING_NOTED);
  return { wrong: [...wrong], forgotten: [...forgotten] };
};

it('keeps a word said wrong apart from one forgotten or left out', () => {
  expect(after(['1:1:0', 'wrong'], ['1:1:1', 'forgotten'], ['1:1:2', 'skipped'], ['1:1:3', 'right'])).toEqual({ wrong: ['1:1:0'], forgotten: ['1:1:1', '1:1:2'] });
});

it('lets go of a word once it is said right', () => {
  expect(after(['1:1:0', 'wrong'], ['1:1:1', 'forgotten'], ['1:1:0', 'right'], ['1:1:1', 'right'])).toEqual({ wrong: [], forgotten: [] });
});
