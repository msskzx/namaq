// see docs/plans/language-quizzes.md
import data from '../data/lexicon/mukhtar';
import { isGenitive, markless } from '../quran/normalize';
import { mukhtarFold } from '../lexicon/mukhtar';
import { shuffle, type Random } from './random';
import { uniqueSources } from './sources';
import { bareWord, source, unstore, type Pair, type StoredPair } from './lexiconPairs';
import { spelledIn } from './lexiconRoot';
import { POOLS } from './poolData';
import { PICKS, type ChoiceKind, type ChoiceQuestion } from './choiceKinds';
import { opensClause, plainWord } from './lexiconVowel';

export const LEXICON_PLURAL = 'LEXICON_PLURAL';
export const LEXICON_PLURAL_NAME = 'ما جمعها؟';

export const PLURALS = '\\((ال[^()\\s]{2,12})\\)([^().]{0,90}?)\\s+(و?جمع(?:ه|ها)|والجمع)\\s+(\\((?!ال)[^()\\s]+\\)(?:\\s+(?:و|أو)\\s*\\((?!ال)[^()\\s]+\\))*|\\(ال[^()\\s]+\\)(?:\\s+(?:و|أو)\\s*\\(ال[^()\\s]+\\))*)';
export const CHOICES = 4;

export function pluralScan(): StoredPair[] {
  return data.entries.flatMap((entry, at) => {
    const text = entry[4];
    const root = mukhtarFold(entry[0]);
    const { bare, place } = markless(text);
    return [...bare.matchAll(new RegExp(PLURALS, 'dgu'))].flatMap(match => {
      if (!root || /جمع|واحد|تأنيث|فإن|أردت/u.test(match[2]) || !opensClause(bare, match.index)) return [];
      const plurals = [...match[4].matchAll(/\(([^()]+)\)/gu)].map(each => each[1]);
      const listAt = (match.indices![4] as [number, number])[0] + 1;
      const printed = [...match[4].matchAll(/\(([^()]+)\)/gu)].map(each => text.slice(...place(each.index + listAt, each.index + listAt + each[1].length)));
      if (!plainWord(text.slice(...place(...(match.indices![1] as [number, number])))) || printed.some(isGenitive) || ![match[1], ...plurals].every(word => spelledIn(root, mukhtarFold(word))) || plurals.some(plural => bareWord(plural) === bareWord(match[1]))) return [];
      const span = (group: number) => place(...(match.indices![group] as [number, number]));
      return [{ at, word: span(1), said: span(3), other: span(4), quote: place(match.index, match.index + match[0].length) }];
    });
  });
}

let pairs: Pair[] | undefined;
export const pluralPairs = () => (pairs ??= POOLS.lexicon.pluralOf.map(unstore));
export const pluralsIn = (pair: Pair) => [...pair.other.matchAll(/\(([^()]+)\)/gu)].map(each => each[1]);

const definite = (pair: Pair) => /^ال/u.test(markless(pluralsIn(pair)[0]).bare);

function question(pair: Pair, random: Random): ChoiceQuestion {
  const own = pluralsIn(pair);
  const right = shuffle(own, random).slice(0, CHOICES - 1);
  const taken = new Set([bareWord(pair.word), ...own.map(bareWord)]);
  const wrong: [string, Pair][] = [];
  for (const other of shuffle(pluralPairs(), random)) {
    if (wrong.length === CHOICES - right.length) break;
    if (other.at === pair.at || taken.has(bareWord(other.word)) || definite(other) !== definite(pair)) continue;
    const plural = shuffle(pluralsIn(other), random)[0];
    if (taken.has(bareWord(plural)) || spelledIn(mukhtarFold(data.entries[pair.at][0]), mukhtarFold(plural))) continue;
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
