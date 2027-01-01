// see docs/plans/language-quizzes.md

import { markless } from '../quran/normalize';
import { fixedOrder, keptPlace, placeOf, shuffle, type Random } from './random';
import { isHeld } from './held';
import { uniqueSources } from './sources';
import { bareWord, type Pair, type StoredPair } from './lexiconScan';
import { source, unstore } from './lexiconPairs';

import { pool } from './poolReader';
import type { ChoiceKind, ChoiceQuestion } from './choiceKinds';

export const LEXICON_DEFINITION = 'LEXICON_DEFINITION';
export const LEXICON_DEFINITION_NAME = 'ما معناها؟';

const COMMON = new Set(['الذي', 'التي', 'الذين', 'وهو', 'وهي', 'كل', 'شيء', 'الشيء', 'على', 'إلى', 'الى', 'عن', 'مع', 'بين', 'كان', 'يكون', 'لها', 'له', 'فيها', 'فيه', 'وغيره', 'وغيرها', 'أيضا']);
const CHOICES = 4;

const definitions = () => pool('lexicon').definition;

export const contentWords = (text: string) => new Set(markless(text).bare.split(/\s+/u).map(word => word.replace(/^(?:وال|بال|كال|فال|ال|و)/u, '')).filter(word => word.length > 2 && !COMMON.has(word)));
const keyOf = (pair: Pair) => `${LEXICON_DEFINITION}:${pair.at}:${pair.word}:${pair.other}`;
const ALSO_NEAR: Record<string, string[]> = { زي: ['قميص'], قراح: ['قفار'], وضح: ['وضااه'], رعاع: ['خامل'], غار: ['فوج', 'ثله', 'نمط', 'عصابه'], هروله: ['هرج'], قاع: ['ظفره'] };
const headOf = (pair: Pair) => markless(pair.word).bare.slice(2);
const near = (a: Pair, b: Pair) => bareWord(a.word) === bareWord(b.word) || contentWords(a.other).has(headOf(b)) || contentWords(b.other).has(headOf(a)) || [...contentWords(a.other)].some(word => contentWords(b.other).has(word));

const placeOfStored = keptPlace<StoredPair>(stored => `${stored.at}:${stored.word[0]}:${stored.other[0]}`);

function question(pair: Pair, random: Random): ChoiceQuestion {
  const wrong: Pair[] = [];
  for (const stored of fixedOrder(definitions(), `${pair.word}:${pair.other}`, placeOfStored)) {
    if (wrong.length === CHOICES - 1) break;
    const other = unstore(stored);
    if (!isHeld(LEXICON_DEFINITION, keyOf(other)) && !ALSO_NEAR[bareWord(pair.word)]?.includes(bareWord(other.word)) && !near(pair, other) && !wrong.some(each => near(each, other))) wrong.push(other);
  }
  const shown = shuffle([pair, ...wrong], random);
  const toWord = placeOf(keyOf(pair)) % 2 === 0;
  const label = (each: Pair) => (toWord ? each.word : each.other);
  return {
    key: keyOf(pair),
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
  questions: (_scope, _difficulty, random, limit = Infinity) => shuffle(definitions(), random).slice(0, limit).map(stored => question(unstore(stored), random)),
  count: () => definitions().length,
};
