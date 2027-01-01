import type { WordVerdict } from './follower';

export type Tally = { wrong: ReadonlySet<string>; forgotten: ReadonlySet<string> };
export const NOTHING_NOTED: Tally = { wrong: new Set(), forgotten: new Set() };

const BACK_TO_IT = 3;
export type Silence<T> = { before: readonly T[]; rights: number };

// see docs/quality/voice-following.md
export function afterWord<T>({ before, rights }: Silence<T>, heard: WordVerdict, now: () => T): Silence<T> {
  if (heard === 'forgotten') return { before: [...before, now()], rights: 0 };
  const said = heard === 'right' ? rights + 1 : rights;
  return { before: said < BACK_TO_IT ? before : [], rights: said };
}

export function noted(tally: Tally, word: string, heard: WordVerdict): Tally {
  const without = (words: ReadonlySet<string>) => [...words].filter(other => other !== word);
  return {
    wrong: new Set([...without(tally.wrong), ...(heard === 'wrong' || heard === 'skipped' ? [word] : [])]),
    forgotten: new Set([...without(tally.forgotten), ...(heard === 'forgotten' ? [word] : [])]),
  };
}
