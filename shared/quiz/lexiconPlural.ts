// see docs/plans/language-quizzes.md
import { mukhtarDirectory } from '../lexicon/directory';
import { markless } from '../quran/normalize';
import { mukhtarFold } from '../lexicon/mukhtar';
import { fixedOrder, shuffle, type Random } from './random';
import { uniqueSources } from './sources';
import { bareWord, placeOfPair, spelledIn, type Pair } from './lexiconScan';
import { source, unstore } from './lexiconPairs';
import { pool } from './poolReader';
import { PICKS, type ChoiceKind, type ChoiceQuestion } from './choiceKinds';

export const LEXICON_PLURAL = 'LEXICON_PLURAL';
export const LEXICON_PLURAL_NAME = 'ما جمعها؟';

export const CHOICES = 4;

let pairs: Pair[] | undefined;
export const pluralPairs = () => (pairs ??= pool('lexicon').pluralOf.map(unstore));
export const pluralsIn = (pair: Pair) => [...pair.other.matchAll(/\(([^()]+)\)/gu)].map(each => each[1]);

const definite = (pair: Pair) => /^ال/u.test(markless(pluralsIn(pair)[0]).bare);

function question(pair: Pair, random: Random): ChoiceQuestion {
  const own = pluralsIn(pair);
  const right = fixedOrder(own, pair.word, bareWord).slice(0, CHOICES - 1);
  const taken = new Set([bareWord(pair.word), ...own.map(bareWord)]);
  const wrong: [string, Pair][] = [];
  for (const other of fixedOrder(pluralPairs(), `${pair.word}:${own[0]}`, placeOfPair)) {
    if (wrong.length === CHOICES - right.length) break;
    if (other.at === pair.at || taken.has(bareWord(other.word)) || definite(other) !== definite(pair)) continue;
    const plural = pluralsIn(other)[0];
    if (taken.has(bareWord(plural)) || spelledIn(mukhtarFold(mukhtarDirectory().entry(pair.at).heading), mukhtarFold(plural))) continue;
    taken.add(bareWord(other.word));
    taken.add(bareWord(plural));
    wrong.push([plural, other]);
  }
  const shown = shuffle([...right.map(plural => [plural, pair] as [string, Pair]), ...wrong], random);
  return {
    key: `${LEXICON_PLURAL}:${pair.at}:${pair.word}:${own[0]}`,
    family: LEXICON_PLURAL,
    promptArabic: `ما جمع «${pair.word}» في مختار الصحاح؟ اختر كل ما يصح.`,
    choices: shown.map(([plural]) => ({ value: plural, labelArabic: plural })),
    correctAnswer: shown.filter(([, owner]) => owner === pair).map(([plural]) => plural).join(PICKS),
    correctAnswers: shown.filter(([, owner]) => owner === pair).map(([plural]) => plural),
    look: { view: 'lexicon', at: pair.at },
    whereOf: Object.fromEntries(shown.map(([plural, owner]) => [plural, owner.quote])),
    sources: uniqueSources(shown.flatMap(([, owner]) => source(owner))),
    evidence: { claimKeys: [] },
  };
}

export const lexiconPluralQuiz: ChoiceKind = {
  id: LEXICON_PLURAL,
  name: LEXICON_PLURAL_NAME,
  party: true,
  questions: (_scope, _difficulty, random, limit = Infinity) => shuffle(pluralPairs(), random).slice(0, limit).map(pair => question(pair, random)),
  count: () => pluralPairs().length,
};
