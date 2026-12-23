import { once } from '../once';
import { hadithDirectory } from '../hadith/directory';
import { chapterAsks } from './chapterAsks';
import { num } from '../quran/arabicNumber';
import type { SahihIndex, SahihKitab } from '../sahih';
import { babWords } from '../hadith/reportText';
import { shuffle, type Random } from './random';
import type { ChoiceKind, ChoiceQuestion } from './choiceKinds';
import { pool } from './poolReader';

export const SAHIH_KITAB = 'SAHIH_KITAB';
export const SAHIH_KITAB_NAME = 'في أيّ كتاب؟';
const CHOICES = 4;
const books = (): SahihIndex[] => Object.values(hadithDirectory().indexes);

const label = (kitab: SahihKitab) => kitab.title.replace(/[ً-ْٰ]/g, '').replace(/[.،]+$/, '').trim();

export type { SahihAsk } from './chapterAsks';
export const sahihKitabAsks = () => chapterAsks(books());

const asks = once(() => books().flatMap(book => pool('sahihKitab')[book.slug].map(ask => ({ book, ask }))));

function question({ book, ask: [n, i, ...kept] }: ReturnType<typeof asks>[number], random: Random): ChoiceQuestion {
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
  return shuffle(asks(), random).slice(0, limit).map(asked => question(asked, random));
}

export const sahihKitabQuiz: ChoiceKind = {
  id: SAHIH_KITAB,
  name: SAHIH_KITAB_NAME,
  party: true,
  questions: (_scope, _difficulty, random, limit = Infinity) => sahihKitabQuestions(random, limit),
  count: () => asks().length,
};
