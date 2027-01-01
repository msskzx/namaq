// see docs/plans/language-quizzes.md

import { fixedOrder, shuffle, type Random } from './random';

import { isHeld } from './held';
import { uniqueSources } from './sources';
import { WRONG, bareWord, meaningOf, nameOfPair, placeOfPair, sideOf, type Pair } from './lexiconScan';
import { source, unstore } from './lexiconPairs';
import { pool } from './poolReader';
import { PICKS, type ChoiceKind, type ChoiceQuestion } from './choiceKinds';

export const LEXICON_MEANING = 'LEXICON_MEANING';
export const LEXICON_MEANING_NAME = 'من معانيها';
export const LEXICON_SAME = 'LEXICON_SAME';
export const LEXICON_SAME_NAME = 'بمعنى واحد';

let glosses: Pair[] | undefined;
export const glossPairs = () => (glosses ??= pool('lexicon').gloss.map(unstore));

const meaningsOfWord = (word: string) => new Set(glossPairs().filter(pair => bareWord(pair.word) === bareWord(word)).map(pair => sideOf(pair.other)));

type Side = string | number;
let ties: Map<Side, Set<Side>> | undefined;
function tiesOf(side: Side) {
  if (!ties) {
    ties = new Map();
    for (const pair of glossPairs()) {
      const [one, two] = [sideOf(pair.word), sideOf(pair.other)];
      ties.set(one, (ties.get(one) ?? new Set([one])).add(two));
      ties.set(two, (ties.get(two) ?? new Set([two])).add(one));
    }
  }
  return ties.get(side) ?? new Set([side]);
}

export function kin(...words: string[]) {
  const near = new Set(words.flatMap(word => [...tiesOf(sideOf(word))]));
  return new Set([...near].flatMap(side => [...tiesOf(side)]));
}

const keyOf = (pair: Pair) => `${LEXICON_MEANING}:${pair.at}:${bareWord(pair.word)}:${bareWord(pair.other)}`;
const ALSO_MEANS: Record<string, string> = { خزعبيل: 'مزاح', خلق: 'ابتداا', رعيه: 'خلق', ركس: 'رجوع', تشبيه: 'موافقه', مشاكله: 'تمثيل', عباده: 'خشوع', نقيبه: 'خلقه', حماسه: 'قوه', منه: 'شجاعه', هبه: 'نشاط', وصب: 'عذاب', داا: 'عاهه', قرا: 'انقطاع', ذمام: 'معاهده', وطيس: 'شده', درقه: 'ستره' };

function meaningWrong(asked: Pair): string[] {
  const used = kin(asked.word, ...glossPairs().filter(pair => bareWord(pair.word) === bareWord(asked.word)).map(pair => pair.other));
  const picked: string[] = [];
  for (const pair of fixedOrder(glossPairs(), nameOfPair(asked), placeOfPair)) {
    if (picked.length === WRONG) break;
    if (isHeld(LEXICON_MEANING, keyOf(pair)) || ALSO_MEANS[bareWord(asked.word)] === bareWord(pair.other) || used.has(sideOf(pair.other)) || picked.some(each => kin(each).has(sideOf(pair.other)))) continue;
    picked.push(pair.other);
  }
  return picked;
}

function meaningQuestion(pair: Pair, random: Random): ChoiceQuestion {
  const choices = shuffle([pair.other, ...meaningWrong(pair)], random);
  return {
    key: keyOf(pair),
    family: LEXICON_MEANING,
    promptArabic: `من معاني «${pair.word}» في مختار الصحاح:`,
    choices: choices.map(value => ({ value, labelArabic: value })),
    correctAnswer: pair.other,
    look: { view: 'lexicon', at: pair.at },
    sources: source(pair),
    evidence: { claimKeys: [] },
  };
}

export const lexiconMeaningQuiz: ChoiceKind = {
  id: LEXICON_MEANING,
  name: LEXICON_MEANING_NAME,
  party: true,
  questions: (_scope, _difficulty, random, limit = Infinity) => shuffle(glossPairs(), random).slice(0, limit).map(pair => meaningQuestion(pair, random)),
  count: () => glossPairs().length,
};

export type Group = { meaning: string; pairs: Pair[] };

let groups: Group[] | undefined;
export function sameGroups() {
  if (groups) return groups;
  const byMeaning = new Map<string, Pair[]>();
  for (const pair of glossPairs()) byMeaning.set(meaningOf(pair), [...(byMeaning.get(meaningOf(pair)) ?? []), pair]);
  return (groups = [...byMeaning].map(([meaning, pairs]) => ({ meaning, pairs: pairs.filter((pair, index) => pairs.findIndex(each => bareWord(each.word) === bareWord(pair.word)) === index) }))
    .filter(group => group.pairs.length >= 2));
}

const CHOICES = 4;

const NOT_OFFERED = new Set(['ضراط', 'تنقل']);

function sameQuestion(group: Group, random: Random): ChoiceQuestion {
  const right = fixedOrder(group.pairs, group.meaning, placeOfPair).slice(0, CHOICES - 1);
  const words = new Set(group.pairs.map(pair => bareWord(pair.word)));
  const side = sideOf(group.pairs[0].other);
  const wrong: Pair[] = [];
  for (const pair of fixedOrder(glossPairs(), group.meaning, placeOfPair)) {
    if (right.length + wrong.length === CHOICES) break;
    if (words.has(bareWord(pair.word)) || NOT_OFFERED.has(bareWord(pair.word)) || meaningsOfWord(pair.word).has(side) || kin(group.pairs[0].other).has(sideOf(pair.word)) || wrong.some(each => sideOf(each.other) === sideOf(pair.other) || bareWord(each.word) === bareWord(pair.word))) continue;
    wrong.push(pair);
  }
  const shown = shuffle([...right, ...wrong], random);
  const correctAnswers = shown.filter(pair => right.includes(pair)).map(pair => pair.word);
  return {
    key: `${LEXICON_SAME}:${group.meaning}:${shown.map(pair => bareWord(pair.word)).sort().join('|')}`,
    family: LEXICON_SAME,
    promptArabic: `أيّ هذه يأتي بمعنى «${group.pairs[0].other}» في مختار الصحاح؟ اختر كل ما يصح.`,
    choices: shown.map(pair => ({ value: pair.word, labelArabic: pair.word })),
    correctAnswer: correctAnswers.join(PICKS),
    correctAnswers,
    look: { view: 'lexicon', at: right[0].at },
    whereOf: Object.fromEntries(shown.map(pair => [pair.word, pair.other])),
    sources: uniqueSources(shown.flatMap(source)),
    evidence: { claimKeys: [] },
  };
}

export const lexiconSameQuiz: ChoiceKind = {
  id: LEXICON_SAME,
  name: LEXICON_SAME_NAME,
  party: true,
  questions: (_scope, _difficulty, random, limit = Infinity) => shuffle(sameGroups(), random).slice(0, limit).map(group => sameQuestion(group, random)),
  count: () => sameGroups().length,
};
