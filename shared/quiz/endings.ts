// see docs/reviewed-quiz-questions.md
import stored from '../data/quiz/endings.json';

type Phrase = [from: string, first: number, end: number];
export type Ending = [hidden: number, ...wrong: Phrase[]];

export const endingsOf = (kind: keyof typeof stored) => Object.entries(stored[kind] as unknown as Record<string, Ending>);

const wordsOf = (text: string) => text.trim().split(/\s+/);
const tidy = (words: string[]) => words.join(' ').replace(/[\s.،:؛»"!]+$/u, '');

export function cutEnding(text: string, [hidden, ...wrong]: Ending, textOf: (from: string) => string) {
  const words = wordsOf(text);
  return {
    start: words.slice(0, -hidden).join(' ').replace(/،$/u, ''),
    end: tidy(words.slice(-hidden)),
    wrong: wrong.map(([from, first, end]) => ({ from, label: tidy(wordsOf(textOf(from)).slice(first, end)) })),
  };
}
