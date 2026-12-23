import type { ChoiceKind, ChoiceQuestion } from './choiceKinds';
import type { Random } from './random';
import { SIRA } from './siraBuilder';

export const SIRA_NAME = 'السيرة والغزوات';

export function siraKind(questions: (random: Random) => ChoiceQuestion[]): ChoiceKind {
  return {
    id: SIRA,
    name: SIRA_NAME,
    party: true,
    questions: (_scope, _difficulty, random, limit = Infinity) => questions(random).slice(0, limit),
    count: () => questions(Math.random).length,
  };
}
