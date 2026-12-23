// see docs/plans/language-quizzes.md

import { markless } from '../quran/normalize';

import { shuffle, type Random } from './random';
import { source, unstore, type Pair } from './lexiconPairs';
import { pool } from './poolReader';
import { PICKS, type ChoiceKind, type ChoiceQuestion } from './choiceKinds';
import { VOWELS, type Vowel, vowelsSaid } from './lexiconScan';
export { VOWELS, type Vowel, MEANING, spellsRoot, opensClause, plainWord, plainMeaning, otherReading, vowelsSaid } from './lexiconScan';

export const LEXICON_VOWEL = 'LEXICON_VOWEL';
export const LEXICON_VOWEL_NAME = 'كيف يُضبط؟';

const LABEL: Record<Vowel, string> = { فتح: 'بالفتح', كسر: 'بالكسر', ضم: 'بالضم' };

let vowelled: Pair[] | undefined;
export const vowelPairs = () => (vowelled ??= pool('lexicon').vowel.map(unstore));

const ownOf = (pair: Pair) => markless(pair.word).bare.slice(2);

function question(pair: Pair): ChoiceQuestion {
  const correctAnswers = vowelsSaid(markless(pair.said).bare).map(vowel => LABEL[vowel]);
  return {
    key: `${LEXICON_VOWEL}:${pair.at}:${pair.word}:${pair.other}`,
    family: LEXICON_VOWEL,
    promptArabic: `كيف يُضبط أوّل «${ownOf(pair)}» بمعنى «${pair.other}» في مختار الصحاح؟ اختر كل ما يصح.`,
    choices: VOWELS.map(vowel => ({ value: LABEL[vowel], labelArabic: LABEL[vowel] })),
    correctAnswer: correctAnswers.join(PICKS),
    correctAnswers,
    look: { view: 'lexicon', at: pair.at },
    sources: source(pair),
    evidence: { claimKeys: [] },
  };
}

export const lexiconVowelQuiz: ChoiceKind = {
  id: LEXICON_VOWEL,
  name: LEXICON_VOWEL_NAME,
  party: true,
  questions: (_scope, _difficulty, random: Random, limit = Infinity) => shuffle(vowelPairs(), random).slice(0, limit).map(question),
  count: () => vowelPairs().length,
};
