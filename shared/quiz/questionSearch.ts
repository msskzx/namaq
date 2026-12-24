import { plainText } from '../sahih';
import { holdsTyped } from '../quran/joinedNames';
import { BOX_ASKED, RECITE_SNIPPET, type ChoiceKind, type ChoiceQuestion } from './choiceKinds';
import { CHOICE_KINDS } from './kinds';
import { DEFAULT_DIFFICULTY } from './difficulty';
import { QUIZ_CATEGORIES } from './scopeParams';
import { seededRandom } from './feedQuiz';

export const SEARCH_SEED = 1;
const SCOPE = { range: null, filters: { categories: QUIZ_CATEGORIES } };
const UNSEARCHED = new Set<string>([RECITE_SNIPPET]);

export const searchedKinds = (on: (kind: ChoiceKind) => boolean) => CHOICE_KINDS.filter(kind => !UNSEARCHED.has(kind.id) && on(kind));

const built = new Map<string, ChoiceQuestion[]>();
export function kindQuestions(kind: ChoiceKind): ChoiceQuestion[] {
  let questions = built.get(kind.id);
  if (!questions) built.set(kind.id, (questions = kind.questions(SCOPE, DEFAULT_DIFFICULTY, seededRandom(SEARCH_SEED))));
  return questions;
}

export function rightLabels(question: ChoiceQuestion): string[] {
  const right = new Set(question.order ?? question.correctAnswers ?? [question.correctAnswer]);
  const labels = question.choices.filter(choice => right.has(choice.value)).map(choice => choice.labelArabic);
  return question.order ? question.order.map(value => question.choices.find(choice => choice.value === value)?.labelArabic ?? value) : labels;
}

export function questionWords(question: ChoiceQuestion): string {
  return plainText([
    question.promptArabic,
    ...(question.quran ?? []),
    question.passage ?? '',
    ...(question.boxes ?? []).filter(box => box !== BOX_ASKED),
    question.nasabLine?.before ?? '',
    question.nasabLine?.after ?? '',
    ...rightLabels(question),
  ].join(' '));
}

export type QuestionEntry = { kind: string; at: number; words: string };

export const entriesOf = (kind: ChoiceKind): QuestionEntry[] =>
  kindQuestions(kind).map((question, at) => ({ kind: kind.id, at, words: questionWords(question) }));

export function findQuestions(entries: readonly QuestionEntry[], query: string): QuestionEntry[] {
  const words = plainText(query).split(' ').filter(Boolean);
  if (!words.length) return [];
  const seen = new Set<string>();
  return entries.filter(entry => {
    if (!words.every(word => holdsTyped(entry.words, word)) || seen.has(`${entry.kind}|${entry.words}`)) return false;
    seen.add(`${entry.kind}|${entry.words}`);
    return true;
  });
}

export function kindCounts(found: readonly QuestionEntry[]): { kind: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const entry of found) counts.set(entry.kind, (counts.get(entry.kind) ?? 0) + 1);
  return [...counts].map(([kind, count]) => ({ kind, count })).sort((a, b) => b.count - a.count);
}
