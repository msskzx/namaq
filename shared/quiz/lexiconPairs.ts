// see docs/plans/language-quizzes.md
import { mukhtarDirectory } from '../lexicon/directory';
import { MUKHTAR_BOOK, mukhtarFold, mukhtarPage, mukhtarPlace, mukhtarStretch } from '../lexicon/mukhtar';

import { pool } from './poolReader';
import { shuffle, type Random } from './random';
import { spelledIn } from './lexiconRoot';
import type { ChoiceKind, ChoiceQuestion } from './choiceKinds';
import { WRONG, type Pair, bareWord } from './lexiconScan';
export { WRONG, type Pair, type StoredPair, type Make, STOP, bareWord, sideOf, type LexiconPools } from './lexiconScan';
import { oppositeWrong, readPair, type StoredPair } from './lexiconScan';
export const unstore = (stored: StoredPair) => readPair(stored, mukhtarDirectory().entry(stored.at).raw);
export const LEXICON_OPPOSITE = 'LEXICON_OPPOSITE';
export const LEXICON_OPPOSITE_NAME = 'ما ضدّها؟';
export const LEXICON_THING = 'LEXICON_THING';
export const LEXICON_THING_NAME = 'ما اسمه؟';

let opposites: Pair[] | undefined;
export const oppositePairs = () => (opposites ??= pool('lexicon').opposite.map(unstore));

let things: Pair[] | undefined;
export const thingPairs = () => (things ??= pool('lexicon').thing.map(unstore));

export const source = (pair: Pair) => [{ book: MUKHTAR_BOOK, author: 'الرازي', at: mukhtarPlace(mukhtarDirectory().entry(pair.at)), quote: pair.quote, words: mukhtarStretch(pair.at, pair.quote), ...(pair.by && { by: pair.by }), url: mukhtarPage(mukhtarDirectory().entry(pair.at)) }];

let asked: Pair[] | undefined;
const oppositeAsked = () => (asked ??= pool('lexicon').oppositeAsked.map(index => oppositePairs()[index]));

function oppositeQuestion(pair: Pair, random: Random): ChoiceQuestion {
  const choices = shuffle([pair.other, ...oppositeWrong(pair, random, oppositePairs())], random);
  return {
    key: `${LEXICON_OPPOSITE}:${pair.at}:${bareWord(pair.word)}:${bareWord(pair.other)}`,
    family: LEXICON_OPPOSITE,
    promptArabic: `ما ضدّ «${pair.word}»؟`,
    choices: choices.map(value => ({ value, labelArabic: value })),
    correctAnswer: pair.other,
    look: { view: 'lexicon', at: pair.at },
    sources: source(pair),
    evidence: { claimKeys: [] },
  };
}

export const lexiconOppositeQuiz: ChoiceKind = {
  id: LEXICON_OPPOSITE,
  name: LEXICON_OPPOSITE_NAME,
  party: true,
  questions: (_scope, _difficulty, random, limit = Infinity) => shuffle(oppositeAsked(), random).slice(0, limit).map(pair => oppositeQuestion(pair, random)),
  count: () => oppositeAsked().length,
};

const PLACE = new Set(['موضع', 'ماوي']);
const relation = (pair: Pair) => (PLACE.has(bareWord(pair.said.split(' ')[0])) ? 'موضع' : bareWord(pair.said.split(' ')[0]));

const thingOf = (pair: Pair) => `${relation(pair)} ${bareWord(pair.said.split(' ')[1])}`;
const tells = (pair: Pair) => pair.said.split(' ').some(word => spelledIn(mukhtarFold(mukhtarDirectory().entry(pair.at).heading), bareWord(word)));

function thingAsked() {
  const seen = new Set<string>();
  return thingPairs().filter(pair => {
    const key = thingOf(pair);
    if (seen.has(key) || tells(pair)) return false;
    seen.add(key);
    return true;
  });
}

function thingWrong(asked: Pair, random: Random): string[] {
  const same = new Set(thingPairs().filter(pair => thingOf(pair) === thingOf(asked)).map(pair => bareWord(pair.word)));
  const kin = thingPairs().filter(pair => relation(pair) === relation(asked) && !tells(pair));
  const pool = kin.length > WRONG + same.size ? kin : thingPairs();
  const picked: string[] = [];
  for (const pair of shuffle(pool, random)) {
    if (picked.length === WRONG) break;
    if (same.has(bareWord(pair.word)) || picked.some(word => bareWord(word) === bareWord(pair.word))) continue;
    picked.push(pair.word);
  }
  return picked;
}

function thingQuestion(pair: Pair, random: Random): ChoiceQuestion {
  const choices = shuffle([pair.word, ...thingWrong(pair, random)], random);
  return {
    key: `${LEXICON_THING}:${pair.at}:${bareWord(pair.word)}`,
    family: LEXICON_THING,
    promptArabic: `ما «${pair.said}»؟`,
    choices: choices.map(value => ({ value, labelArabic: value })),
    correctAnswer: pair.word,
    look: { view: 'lexicon', at: pair.at },
    sources: source(pair),
    evidence: { claimKeys: [] },
  };
}

export const lexiconThingQuiz: ChoiceKind = {
  id: LEXICON_THING,
  name: LEXICON_THING_NAME,
  party: true,
  questions: (_scope, _difficulty, random, limit = Infinity) => shuffle(thingAsked(), random).slice(0, limit).map(pair => thingQuestion(pair, random)),
  count: () => thingAsked().length,
};
