// see docs/plans/language-quizzes.md
import data from '../data/lexicon/mukhtar';
import { mukhtarFold } from '../lexicon/mukhtar';
import { isGenitive, unended } from '../quran/normalize';
import { shuffle, type Random } from './random';
import { spelledIn } from './lexiconRoot';
import { uniqueSources } from './sources';
import { bareWord, every, sideOf, source, STOP, unstore, WRONG, type Pair, type StoredPair } from './lexiconPairs';
import { POOLS } from './poolData';
import { PICKS, type ChoiceKind, type ChoiceQuestion } from './choiceKinds';

export const LEXICON_MEANING = 'LEXICON_MEANING';
export const LEXICON_MEANING_NAME = 'من معانيها';
export const LEXICON_SAME = 'LEXICON_SAME';
export const LEXICON_SAME_NAME = 'بمعنى واحد';

const WORD = '[^\\s.,،()]+';
const VOWELLED = `(?:(?:بال(?:فتح|كسر|ضم)|ب(?:فتح|كسر|ضم)\\s+ال${WORD}(?:\\s+(?:وال${WORD}|و(?:فتحها|كسرها|ضمها)))?|بوزن\\s+${WORD})\\s+)?`;
const GLOSS = new RegExp(`(?<!قد\\s+)\\((ال[^()\\s]{2,12})\\)\\s+${VOWELLED}(ال${WORD})${STOP.replace('و?\\(', 'و\\(')}`, 'gu');

const NOT_MEANING = new Set(['اسم', 'مصدر', 'جمع', 'واحده', 'واحد', 'مثله', 'لغه', 'معروف', 'ذي', 'تي', 'الف', 'باا', 'تاا', 'ثاا', 'جيم', 'حاا', 'خاا', 'دال', 'ذال', 'راا', 'زاي', 'زاا', 'سين', 'شين', 'صاد', 'ضاد', 'طاا', 'ظاا', 'عين', 'غين', 'فاا', 'قاف', 'كاف', 'لام', 'ميم', 'نون', 'هاا', 'واو', 'ياا', 'همزه']);

export const meaningOf = (pair: Pair) => unended(pair.other);

const tells = (pair: Pair) => spelledIn(mukhtarFold(data.entries[pair.at][0]), bareWord(pair.other));

export function glossScan(): StoredPair[] {
  const seen = new Set<string>();
  return every(GLOSS, (place, quote, at) => ({ at, word: place(1), other: place(2), said: place(2), quote })).filter(stored => {
    const pair = unstore(stored);
    const key = `${bareWord(pair.word)}|${meaningOf(pair)}`;
    if (isGenitive(pair.word) || NOT_MEANING.has(bareWord(pair.other)) || bareWord(pair.word) === bareWord(pair.other) || tells(pair) || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

let glosses: Pair[] | undefined;
export const glossPairs = () => (glosses ??= POOLS.lexicon.gloss.map(unstore));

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

function meaningWrong(asked: Pair, random: Random | null): string[] {
  const used = kin(asked.word, ...glossPairs().filter(pair => bareWord(pair.word) === bareWord(asked.word)).map(pair => pair.other));
  const picked: string[] = [];
  for (const pair of random ? shuffle(glossPairs(), random) : glossPairs()) {
    if (picked.length === WRONG) break;
    if (used.has(sideOf(pair.other)) || picked.some(each => kin(each).has(sideOf(pair.other)))) continue;
    picked.push(pair.other);
  }
  return picked;
}

function meaningQuestion(pair: Pair, random: Random): ChoiceQuestion {
  const choices = shuffle([pair.other, ...meaningWrong(pair, random)], random);
  return {
    key: `${LEXICON_MEANING}:${pair.at}:${bareWord(pair.word)}:${bareWord(pair.other)}`,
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

function sameQuestion(group: Group, random: Random): ChoiceQuestion {
  const right = shuffle(group.pairs, random).slice(0, CHOICES - 1);
  const words = new Set(group.pairs.map(pair => bareWord(pair.word)));
  const side = sideOf(group.pairs[0].other);
  const wrong: Pair[] = [];
  for (const pair of shuffle(glossPairs(), random)) {
    if (right.length + wrong.length === CHOICES) break;
    if (words.has(bareWord(pair.word)) || meaningsOfWord(pair.word).has(side) || kin(group.pairs[0].other).has(sideOf(pair.word)) || wrong.some(each => sideOf(each.other) === sideOf(pair.other) || bareWord(each.word) === bareWord(pair.word))) continue;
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
