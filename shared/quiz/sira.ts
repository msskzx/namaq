import { SIRA_ALTERNATIVES } from './siraBuilder';
import type { ChoiceQuestion } from './choiceKinds';
import { fixedOrder, shuffle, type Random } from './random';
import { siraKind } from './siraKind';

let selected: ChoiceQuestion[] | undefined;

export function installSira(questions: ChoiceQuestion[]) {
  if (!questions.length) throw Error('Missing selected Sira questions');
  selected = questions;
}

export function siraQuestions(random: Random) {
  if (!selected) throw Error('Sira questions have not opened');
  return shuffle(selected, random).map(question => {
    const { choices, correctAnswer, choiceWords } = question;
    const right = choices.find(choice => choice.value === correctAnswer)!;
    const others = fixedOrder(choices.filter(choice => choice !== right), question.key, choice => choice.labelArabic).slice(0, SIRA_ALTERNATIVES);
    const drawn = shuffle([right, ...others], random);
    return {
      ...question,
      correctAnswer: String(drawn.indexOf(right)),
      choices: drawn.map((choice, i) => ({ value: String(i), labelArabic: choice.labelArabic })),
      choiceWords: choiceWords && Object.fromEntries(drawn.map((choice, i) => [i, choiceWords[choice.value]])),
    };
  });
}

export const siraQuiz = siraKind(siraQuestions);
