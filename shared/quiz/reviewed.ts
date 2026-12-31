// see docs/reviewed-quiz-questions.md
import branches from '../data/quiz/reviewed/BRANCHES.json';
import compare from '../data/quiz/reviewed/COMPARE.json';
import { byMushaf } from '../quran/growth';
import type { BranchQuestion } from './branchQuestions';
import { isRightChoice, type ChoiceQuestion } from './choiceKinds';

export type ReviewedQuestion = { key: string; print: string; why?: string };
export type ReviewedTree = ReviewedQuestion & { group: string; places: [key: string, start: number, end: number][] };

export const REVIEWED = {
  BRANCHES: branches as unknown as ReviewedTree[],
  COMPARE: compare as unknown as ReviewedQuestion[],
};

function questionPrint(shown: string[], right: string[], wrong: string[]): string {
  let high = 0xdeadbeef;
  let low = 0x41c6ce57;
  for (const char of JSON.stringify([shown, right, wrong])) {
    const code = char.codePointAt(0)!;
    high = Math.imul(high ^ code, 2654435761);
    low = Math.imul(low ^ code, 1597334677);
  }
  high = Math.imul(high ^ (high >>> 16), 2246822507) ^ Math.imul(low ^ (low >>> 13), 3266489909);
  low = Math.imul(low ^ (low >>> 16), 2246822507) ^ Math.imul(high ^ (high >>> 13), 3266489909);
  return (4294967296 * (2097151 & low) + (high >>> 0)).toString(36);
}

function textOf(question: BranchQuestion | ChoiceQuestion): [shown: string[], right: string[], wrong: string[]] {
  if ('tree' in question && question.tree) {
    const ayat = question.branches.flatMap(branch => branch.ayat).sort((a, b) => byMushaf(a.key, b.key));
    return [[question.correctAnswer, ...ayat.map(ayah => ayah.key)], ayat.map(ayah => ayah.words.join(' ')), []];
  }
  if ('compare' in question && question.compare) {
    const { shown, asked, blanks } = question.compare;
    const given = asked.words.map((word, at) => blanks.some(([from, to]) => at >= from && at < to) ? '…' : word);
    return [[shown.key, shown.words.join(' '), asked.key, given.join(' ')], blanks.map(([from, to]) => asked.words.slice(from, to).join(' ')), []];
  }
  const labels = (right: boolean) => question.choices.filter(choice => isRightChoice(question, choice.value) === right).map(choice => choice.labelArabic).sort();
  const passage = 'passage' in question && question.passage ? [question.passage] : [];
  return [[question.promptArabic, ...passage], labels(true), labels(false)];
}

export const printOf = (question: BranchQuestion | ChoiceQuestion) => questionPrint(...textOf(question));
