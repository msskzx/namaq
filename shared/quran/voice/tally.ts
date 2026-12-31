import type { WordVerdict } from './follower';

export type Tally = { wrong: ReadonlySet<string>; forgotten: ReadonlySet<string> };
export const NOTHING_NOTED: Tally = { wrong: new Set(), forgotten: new Set() };

export function noted(tally: Tally, word: string, heard: WordVerdict): Tally {
  const without = (words: ReadonlySet<string>) => [...words].filter(other => other !== word);
  return {
    wrong: new Set([...without(tally.wrong), ...(heard === 'wrong' ? [word] : [])]),
    forgotten: new Set([...without(tally.forgotten), ...(heard === 'forgotten' || heard === 'skipped' ? [word] : [])]),
  };
}
