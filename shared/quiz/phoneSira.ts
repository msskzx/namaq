import type { ChoiceQuestion } from './choiceKinds';
import { shuffle, type Random } from './random';
import { siraKind } from './siraKind';

export { openingCut, tailCut, SIRA } from './siraBuilder';
export { SIRA_NAME } from './siraKind';

let selected: ChoiceQuestion[] | undefined;

export function installSira(questions: ChoiceQuestion[]) {
  if (!questions.length) throw Error('Missing selected Sira questions');
  selected = questions;
}

export function siraQuestions(random: Random) {
  if (!selected) throw Error('Sira questions have not opened');
  return shuffle(selected, random).map(question => ({ ...question, choices: shuffle(question.choices, random) }));
}

export const siraQuiz = siraKind(siraQuestions);
