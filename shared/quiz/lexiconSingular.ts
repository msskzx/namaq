// see docs/plans/language-quizzes.md

import { fixedOrder, placeOf, shuffle, type Random } from './random';
import { uniqueSources } from './sources';
import { bareWord, placeOfPair, type Pair } from './lexiconScan';
import { source, unstore } from './lexiconPairs';
import { pool } from './poolReader';

import { PICKS, type ChoiceKind, type ChoiceQuestion } from './choiceKinds';

export const LEXICON_NO_SINGULAR = 'LEXICON_NO_SINGULAR';
export const LEXICON_NO_SINGULAR_NAME = 'لا واحد له من لفظه';

const BOOK_GIVES_A_SINGULAR = new Set(['حماال', 'عرم']);
const READ_AS_ANOTHER_WORD = new Set(['اولي']);

let none: Pair[] | undefined;
export const noSingular = () => (none ??= pool('lexicon').none.map(unstore).filter(pair => !BOOK_GIVES_A_SINGULAR.has(bareWord(pair.word)) && !READ_AS_ANOTHER_WORD.has(bareWord(pair.word))));

let plurals: Pair[] | undefined;
export const pluralsOfSingular = () => (plurals ??= pool('lexicon').plural.map(unstore));

const CHOICES = 4;

function question(anchor: Pair, random: Random): ChoiceQuestion {
  const others = fixedOrder(noSingular().filter(pair => bareWord(pair.word) !== bareWord(anchor.word)), bareWord(anchor.word), placeOfPair);
  const right = [anchor, ...others.slice(0, placeOf(bareWord(anchor.word)) % 3)];
  const wrong = fixedOrder(pluralsOfSingular(), bareWord(anchor.word), placeOfPair).filter((pair, index, all) => all.findIndex(each => bareWord(each.word) === bareWord(pair.word)) === index).slice(0, CHOICES - right.length);
  const shown = shuffle([...right, ...wrong], random);
  const correctAnswers = shown.filter(pair => right.includes(pair)).map(pair => pair.word);
  return {
    key: `${LEXICON_NO_SINGULAR}:${bareWord(anchor.word)}`,
    family: LEXICON_NO_SINGULAR,
    promptArabic: 'أيّ هذه لا واحد له من لفظه في مختار الصحاح؟ اختر كل ما يصح.',
    choices: shown.map(pair => ({ value: pair.word, labelArabic: pair.word })),
    correctAnswer: correctAnswers.join(PICKS),
    correctAnswers,
    look: { view: 'lexicon', at: anchor.at },
    whereOf: Object.fromEntries(shown.map(pair => [pair.word, pair.quote])),
    sources: uniqueSources(shown.flatMap(source)),
    evidence: { claimKeys: [] },
  };
}

export const lexiconNoSingularQuiz: ChoiceKind = {
  id: LEXICON_NO_SINGULAR,
  name: LEXICON_NO_SINGULAR_NAME,
  party: true,
  questions: (_scope, _difficulty, random, limit = Infinity) => shuffle(noSingular(), random).slice(0, limit).map(anchor => question(anchor, random)),
  count: () => noSingular().length,
};
