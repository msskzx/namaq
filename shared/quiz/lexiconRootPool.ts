import type { BranchAyah } from '../quran/branches';
import { affixForms, daggerAsAlif, rootLetters } from '../quran/normalize';
import { corpusWords, type WordsData } from '../quran/words';
import { fold } from '../lexicon/entry';
import { spelledIn, type StoredHead } from './lexiconScan';
import { fixedOrder } from './random';

// see docs/plans/quiz-pools.md
export type RootPool = [key: string, places: [word: number, answer: number][]][];
export type RootBook = { roots: StoredHead[]; heading: (at: number) => string | null; folded: (at: number) => string };

const WRONG = 3;
const WEAK = new Set(['ا', 'و', 'ي', 'ء']);
const SHORTEST_FORM = 3;
// see docs/plans/muajam.md
const ALSO_ITS_ROOT: Record<string, string[]> = { ءله: ['ليه', 'ءلل', 'وله'], سما: ['وسم'], ذرر: ['ذرء'], كون: ['مكن'], دنا: ['دنء'], فءي: ['فيء'], مطا: ['مطط'], ليت: ['ءلت'], منا: ['مين'], ءني: ['ءين'], نءي: ['نوء'], غيث: ['غوث'], غوث: ['غيث'] };
const ELSEWHERE_IN_THE_BOOK = ['جِيد', 'زَالَت', 'تَارَة', 'لُمَّ'];
const MISPRINTED_HEADING = 'شكء';

export const lexiconWordForms = (word: string, lemma: string) => [...new Set([word, lemma].flatMap(text => affixForms(fold(daggerAsAlif(text)))))].filter(form => form.length >= SHORTEST_FORM);

export function lemmaAt(data: WordsData, key: string, word: number) {
  const [surah, ayah] = key.split(':').map(Number);
  const split = data.ayat[surah - 1]?.[ayah - 1]?.split(' ') ?? [];
  const lemmas = corpusWords(key, word).flatMap(at => (split[at] ?? '').split('+')).map(lemma => data.lemmas[Number(lemma)]).filter(lemma => lemma?.[2]);
  return new Set(lemmas.map(lemma => lemma[2])).size === 1 ? { name: lemmas[0][0], root: lemmas[0][2] } : null;
}

const pairKey = (a: string, b: string) => (a < b ? a + b : b + a);
const pairsOf = (letters: string) => {
  const set = [...new Set(letters)];
  return set.flatMap((a, i) => set.slice(i + 1).map(b => pairKey(a, b)));
};

const shared = (a: string, b: string) => {
  const left = [...b];
  return [...a].filter(letter => {
    const at = left.indexOf(letter);
    if (at < 0) return false;
    left.splice(at, 1);
    return true;
  }).length;
};

export function wrongRoots({ roots, heading, folded }: RootBook) {
  const byPair = new Map<string, StoredHead[]>();
  for (const head of roots) for (const pair of pairsOf(head[1])) byPair.set(pair, [...(byPair.get(pair) ?? []), head]);
  const nearAnswer = new Map<number, StoredHead[]>();

  function nearOf(answer: number): StoredHead[] {
    let found = nearAnswer.get(answer);
    if (!found) {
      const right = rootLetters(heading(answer)!);
      const near = new Map(pairsOf(right).flatMap(pair => byPair.get(pair) ?? []).map(head => [head[0], head]));
      found = [...near.values()].filter(([at, letters]) => at !== answer && letters !== right && !ALSO_ITS_ROOT[right]?.includes(letters) && letters.length === right.length && shared(letters, right) >= 2);
      nearAnswer.set(answer, found);
    }
    return found;
  }

  return function wrongOf(word: string, lemma: string, answer: number, question?: string): number[] {
    const own = new Set(rootLetters(word));
    const forms = lexiconWordForms(word, lemma);
    const near = nearOf(answer).filter(([, letters]) => [...letters].every(letter => own.has(letter) || WEAK.has(letter)));
    const shown = new Set([heading(answer)]);
    const picked: number[] = [];
    for (const [at] of question === undefined ? near : fixedOrder(near, question, ([head]) => heading(head) ?? '')) {
      if (picked.length === WRONG) break;
      const text = heading(at);
      if (shown.has(text) || forms.some(form => folded(at).includes(form))) continue;
      shown.add(text);
      picked.push(at);
    }
    return picked;
  };
}

export function rootPool(ayat: BranchAyah[], data: WordsData, book: RootBook, entryOf: (root: string) => number | undefined): RootPool {
  const wrongOf = wrongRoots(book);
  const enough = new Map<string, boolean>();
  function answerAt(key: string, word: number, text: string) {
    const lemma = lemmaAt(data, key, word);
    const answer = lemma ? entryOf(lemma.root) : undefined;
    const heading = answer === undefined ? null : book.heading(answer);
    if (!lemma || answer === undefined || !heading || ELSEWHERE_IN_THE_BOOK.includes(lemma.name) || rootLetters(heading) === MISPRINTED_HEADING || spelledIn(rootLetters(heading), rootLetters(text))) return null;
    const id = `${text}:${answer}`;
    if (!enough.has(id)) enough.set(id, wrongOf(text, lemma.name, answer).length === WRONG);
    return enough.get(id) ? answer : null;
  }
  return ayat.flatMap(({ key, words }): RootPool => {
    const places = words.flatMap((text, word): [number, number][] => {
      const answer = answerAt(key, word, text);
      return answer === null ? [] : [[word, answer]];
    });
    return places.length ? [[key, places]] : [];
  });
}
