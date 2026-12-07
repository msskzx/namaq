// see docs/plans/language-quizzes.md
import data from '../data/lexicon/mukhtar';
import { markless } from '../quran/normalize';
import { shuffle, type Random } from './random';
import { uniqueSources } from './sources';
import { bareWord, source, unstore, type Pair, type StoredPair } from './lexiconPairs';
import { POOLS } from './poolData';
import { spelledIn } from './lexiconRoot';
import { mukhtarFold } from '../lexicon/mukhtar';
import { PICKS, type ChoiceKind, type ChoiceQuestion } from './choiceKinds';

export const LEXICON_NO_SINGULAR = 'LEXICON_NO_SINGULAR';
export const LEXICON_NO_SINGULAR_NAME = 'لا واحد له من لفظه';

const NONE = /\(([^()\s]{2,12})\)([^.()]*?)لا واحد (?:لها|له) من (?:لفظها|لفظه)/gu;
const WORD = '[^\\s.,،()]+';
const SAID = `(?:(?:أيضا|بالفتح|بالكسر|بالضم|بفتحتين|بضمتين|ب(?:فتح|كسر|ضم)\\s+ال${WORD}(?:\\s+(?:وال${WORD}|و(?:فتحها|كسرها|ضمها|سكونها)))?|بوزن\\s+${WORD})\\s+)*`;
const PLURAL = new RegExp(`\\((ال[^()\\s]{2,12})\\)\\s+${SAID}(جمع\\s+(?!لا\\s|ال|مقلوب)${WORD})`, 'gu');

function found(pattern: RegExp, keep: (match: RegExpMatchArray) => boolean): StoredPair[] {
  return data.entries.flatMap((entry, at) => {
    const { bare, place } = markless(entry[4]);
    return [...bare.matchAll(pattern)].filter(keep).map(match => {
      const by = bare.slice(0, match.index).match(/قال\s+(ال[^\s:]+):\s*$/u);
      const wordAt = match.index + 1;
      const saidAt = match.index + match[0].lastIndexOf(match[2]);
      const said = place(saidAt, saidAt + match[2].length);
      const pair: StoredPair = { at, word: place(wordAt, wordAt + match[1].length), other: said, said, quote: place(match.index, match.index + match[0].length) };
      const byAt = by ? match.index - by[0].length + by[0].indexOf(by[1]) : 0;
      return by ? { ...pair, by: place(byAt, byAt + by[1].length) } : pair;
    });
  });
}

export function singularScan(): { none: StoredPair[]; plural: StoredPair[] } {
  const none = found(NONE, match => !/التي|قيل/u.test(match[2]));
  const noneWords = new Set(none.map(stored => bareWord(unstore(stored).word)));
  const plural = found(PLURAL, () => true).filter(stored => {
    const pair = unstore(stored);
    const singular = bareWord(pair.said.split(/\s+/u)[1]);
    return spelledIn(mukhtarFold(data.entries[pair.at][0]), singular) && singular !== bareWord(pair.word) && !noneWords.has(bareWord(pair.word));
  });
  return { none, plural };
}

let none: Pair[] | undefined;
export const noSingular = () => (none ??= POOLS.lexicon.none.map(unstore));

let plurals: Pair[] | undefined;
export const pluralsOfSingular = () => (plurals ??= POOLS.lexicon.plural.map(unstore));

const CHOICES = 4;

function question(anchor: Pair, random: Random): ChoiceQuestion {
  const others = shuffle(noSingular().filter(pair => bareWord(pair.word) !== bareWord(anchor.word)), random);
  const right = [anchor, ...others.slice(0, Math.floor(random() * 3))];
  const wrong = shuffle(pluralsOfSingular(), random).filter((pair, index, all) => all.findIndex(each => bareWord(each.word) === bareWord(pair.word)) === index).slice(0, CHOICES - right.length);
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
