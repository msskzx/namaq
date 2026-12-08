// see docs/plans/language-quizzes.md
import data from '../data/lexicon/mukhtar';
import { markless } from '../quran/normalize';
import { shuffle, type Random } from './random';
import { uniqueSources } from './sources';
import { bareWord, source, unstore, type Pair, type StoredPair } from './lexiconPairs';
import { MEANING, opensClause, plainMeaning, plainWord } from './lexiconVowel';
import { mukhtarFold } from '../lexicon/mukhtar';
import { POOLS } from './poolData';
import type { ChoiceKind, ChoiceQuestion } from './choiceKinds';

export const LEXICON_DEFINITION = 'LEXICON_DEFINITION';
export const LEXICON_DEFINITION_NAME = 'ما معناها؟';

const SAID = '(?:(?:بال(?:فتح|كسر|ضم)|بفتحتين|بضمتين|بكسرتين|ب(?:فتح|كسر|ضم|سكون)\\s+ال\\S+|بالتحريك|بالتشديد|بوزن\\s+\\S+)(?:\\s+(?:و(?:فتح|كسر|ضم|سكون)ها|وال(?:تشديد|مد|قصر|فتح|كسر|ضم)))?\\s+)?';
const DEFINED = () => new RegExp(`\\((ال[^()\\s]{2,12})\\)\\s+${SAID}${MEANING}`, 'gdu');
const SHORTEST = 2;
const OPENS = /^(?:ال\S+|ما|ضرب|نبت|شجر|شجرة|شيء|طائر|دابة|دويبة|حب|جنس|قوم|اسم|عرق|داء|دواء|ثوب|جلد|حجر|ريح|نهر|ماء|لحم|عظم|حبل|طعام|موضع)\s/u;
const COMMON = new Set(['الذي', 'التي', 'الذين', 'وهو', 'وهي', 'كل', 'شيء', 'الشيء', 'على', 'إلى', 'الى', 'عن', 'مع', 'بين', 'كان', 'يكون', 'لها', 'له', 'فيها', 'فيه', 'وغيره', 'وغيرها', 'أيضا']);
const CHOICES = 4;
const HALF = 0.5;

export function definitionScan(): StoredPair[] {
  return data.entries.flatMap((entry, at) => {
    const text = entry[4];
    const { bare, place } = markless(text);
    return [...bare.matchAll(DEFINED())].flatMap(match => {
      const [word, meaning] = [match[1], match[2]];
      const after = bare.slice(match.index + match[0].length);
      if (meaning.split(/\s+/u).length < SHORTEST || !OPENS.test(meaning) || /^(?:ضد|خلاف|ولد|صوت|مأوى|موضع|بمعنى)\s|^(?:الذي|التي)\s+في\s/u.test(meaning) || !opensClause(bare, match.index) || !plainMeaning(meaning, word.slice(2), after, mukhtarFold(entry[0]))) return [];
      const span = (group: number) => place(...(match.indices![group] as [number, number]));
      if (!plainWord(text.slice(...span(1)))) return [];
      return [{ at, word: span(1), said: span(2), other: span(2), quote: place(match.index, match.index + match[0].length) }];
    });
  });
}

let pairs: Pair[] | undefined;
export const definitionPairs = () => (pairs ??= POOLS.lexicon.definition.map(unstore));

export const contentWords = (text: string) => new Set(markless(text).bare.split(/\s+/u).map(word => word.replace(/^(?:وال|بال|كال|فال|ال|و)/u, '')).filter(word => word.length > 2 && !COMMON.has(word)));
const headOf = (pair: Pair) => markless(pair.word).bare.slice(2);
const near = (a: Pair, b: Pair) => bareWord(a.word) === bareWord(b.word) || contentWords(a.other).has(headOf(b)) || contentWords(b.other).has(headOf(a)) || [...contentWords(a.other)].some(word => contentWords(b.other).has(word));

function question(pair: Pair, random: Random): ChoiceQuestion {
  const wrong: Pair[] = [];
  for (const other of shuffle(definitionPairs(), random)) {
    if (wrong.length === CHOICES - 1) break;
    if (!near(pair, other) && !wrong.some(each => near(each, other))) wrong.push(other);
  }
  const shown = shuffle([pair, ...wrong], random);
  const toWord = random() < HALF;
  const label = (each: Pair) => (toWord ? each.word : each.other);
  return {
    key: `${LEXICON_DEFINITION}:${pair.at}:${pair.word}:${pair.other}:${toWord ? 'word' : 'meaning'}`,
    family: LEXICON_DEFINITION,
    promptArabic: toWord ? `أيّ كلمة يقول الرازي في مختار الصحاح إنها «${pair.other}»؟` : `من معاني «${pair.word}» في مختار الصحاح:`,
    choices: shown.map(each => ({ value: label(each), labelArabic: label(each) })),
    correctAnswer: label(pair),
    look: { view: 'lexicon', at: pair.at },
    whereOf: Object.fromEntries(shown.map(each => [label(each), each.quote])),
    sources: uniqueSources(shown.flatMap(source)),
    evidence: { claimKeys: [] },
  };
}

export const lexiconDefinitionQuiz: ChoiceKind = {
  id: LEXICON_DEFINITION,
  name: LEXICON_DEFINITION_NAME,
  party: true,
  questions: (_scope, _difficulty, random, limit = Infinity) => shuffle(definitionPairs(), random).slice(0, limit).map(pair => question(pair, random)),
  count: () => definitionPairs().length,
};
