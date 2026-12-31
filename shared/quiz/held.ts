// see docs/reviewed-quiz-questions.md
import held from '../data/quiz/held.json';
import type { ChoiceKind } from './choiceKinds';

export const HELD: Record<string, Record<string, string>> = held;

export function withoutHeld(kind: ChoiceKind): ChoiceKind {
  const keys = new Set(Object.keys(HELD[kind.id] ?? {}));
  if (!keys.size) return kind;
  return {
    ...kind,
    questions: (scope, difficulty, random, limit = Infinity) => kind.questions(scope, difficulty, random, limit + keys.size).filter(question => !keys.has(question.key)).slice(0, limit),
    count: scope => kind.count(scope) - keys.size,
  };
}
