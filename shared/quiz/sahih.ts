import bukhari from '../data/hadith/bukhari.json';
import muslim from '../data/hadith/muslim.json';
import { normalizeWord } from '../quran/normalize';
import { num } from '../quran/arabicNumber';
import type { SahihIndex, SahihKitab } from '../sahih';
import { babWords } from '../hadith/reportText';
import { shuffle, type Random } from './random';
import type { ChoiceKind, ChoiceQuestion } from './choiceKinds';
import { POOLS } from './poolData';

export const SAHIH_KITAB = 'SAHIH_KITAB';
export const SAHIH_KITAB_NAME = 'في أيّ كتاب؟';
const CHOICES = 4;
const BOOKS = [bukhari, muslim] as SahihIndex[];

const seen = new Map<string, string[]>();
const words = (text: string) => seen.get(text) ?? seen.set(text, wordsOf(text)).get(text)!;
const wordsOf = (text: string) => text.split(/\s+/).map(word => normalizeWord(word).replace(/[^ء-ي]/g, '').replace(/^(?:[وفبلك]?ال)(?=\S{2})/, ''))
  .filter(word => word && word !== 'باب' && word !== 'كتاب' && word !== 'ابواب');

const LITTLE = new Set(['في', 'من', 'ما', 'عن', 'علي', 'الي', 'وغيرها', 'وغيره', 'رضي', 'الله', 'تعالي', 'عنهم', 'جاء']);
const core = (word: string) => word.replace(/^[وفبلك]?(?:ال|لل)/, '').replace(/(?:ات|ه|ها|هم|ين|ون)$/, '') || word;

const skeletons = new Map<string, string>();
const skeleton = (word: string) => skeletons.get(word) ?? skeletons.set(word, core(word).replace(/[اويىءئؤةهت]/g, '')).get(word)!;
const near = (a: string, b: string) => a.includes(b) || (a.length >= 3 && b.includes(a))
  || (skeleton(a).length >= 3 && skeleton(b).length >= 3 && (skeleton(a).includes(skeleton(b)) || skeleton(b).includes(skeleton(a))));
const kitabWords = new Map<SahihKitab, string[]>();
const cores = new Map<string, string[]>();
const named = (kitab: SahihKitab, title: string) => {
  const mine = cores.get(title) ?? cores.set(title, words(title).map(core)).get(title)!;
  if (!kitabWords.has(kitab)) kitabWords.set(kitab, words(kitab.title).filter(word => !LITTLE.has(word)).map(core).filter(word => word.length >= 2));
  return kitabWords.get(kitab)!.some(word => mine.some(other => near(other, word)));
};
const label = (kitab: SahihKitab) => kitab.title.replace(/[ً-ْٰ]/g, '').replace(/[.،]+$/, '').trim();

export type SahihAsk = [n: number, i: number, ...kept: number[]];

export function sahihKitabAsks(): Record<string, SahihAsk[]> {
  return Object.fromEntries(BOOKS.map(book => {
    const homes = new Map<string, Set<number>>();
    for (const kitab of book.kitabs) for (const bab of kitab.babs) {
      const key = words(bab.title).join(' ');
      homes.set(key, (homes.get(key) ?? new Set()).add(kitab.n));
    }
    return [book.slug, book.kitabs.flatMap(kitab => kitab.babs.flatMap((bab, i): SahihAsk[] => {
      const said = words(bab.title);
      if (said.length < 3 || !bab.from || named(kitab, bab.title)) return [];
      if (/^و?(?:قول|قوله|قولوا|حدثنا)$/.test(said[0] ?? '') || /﴿/.test(bab.title)) return [];
      const kept = book.kitabs.filter(other => other !== kitab && (homes.get(said.join(' '))!.has(other.n) || named(other, bab.title))).map(other => other.n);
      return book.kitabs.length - 1 - kept.length >= CHOICES - 1 ? [[kitab.n, i, ...kept]] : [];
    }))];
  }));
}

const ASKS = BOOKS.flatMap(book => POOLS.sahihKitab[book.slug].map(ask => ({ book, ask })));

function question({ book, ask: [n, i, ...kept] }: (typeof ASKS)[number], random: Random): ChoiceQuestion {
  const kitab = book.kitabs.find(each => each.n === n)!;
  const bab = kitab.babs[i];
  const wrong = book.kitabs.filter(other => other !== kitab && !kept.includes(other.n));
  const choices = shuffle([kitab, ...shuffle(wrong, random).slice(0, CHOICES - 1)], random);
  const ask = book.headingsBy === 'nawawi' ? `في أيّ كتاب من ${book.title} بوّب النووي هذا الباب؟` : `في أيّ كتاب من ${book.title} هذا الباب؟`;
  return {
    key: `${SAHIH_KITAB}:${book.slug}:${kitab.n}:${i}`,
    family: SAHIH_KITAB,
    promptArabic: `${bab.title}\n${ask}`,
    promptWords: [{ words: babWords(book.slug, kitab.n, bab.title) }],
    choices: choices.map((each, at) => ({ value: String(at), labelArabic: label(each) })),
    correctAnswer: String(choices.indexOf(kitab)),
    sources: [{ book: book.title, at: `${kitab.title}، الحديث ${num(bab.from)}`, quote: bab.title, words: babWords(book.slug, kitab.n, bab.title), ...(book.headingsBy === 'nawawi' && { by: 'تبويب النووي' }) }],
    look: { view: 'sahih', book: book.slug, mark: kitab.n },
    evidence: { claimKeys: [] },
  } satisfies ChoiceQuestion;
}

export function sahihKitabQuestions(random: Random, limit = Infinity): ChoiceQuestion[] {
  return shuffle(ASKS, random).slice(0, limit).map(asked => question(asked, random));
}

export const sahihKitabQuiz: ChoiceKind = {
  id: SAHIH_KITAB,
  name: SAHIH_KITAB_NAME,
  party: true,
  questions: (_scope, _difficulty, random, limit = Infinity) => sahihKitabQuestions(random, limit),
  count: () => ASKS.length,
};
