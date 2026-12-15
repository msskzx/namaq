import { readFileSync } from 'node:fs';
import { findHadith, type SahihText } from '@shared/sahih';
import { FATIHA_HADITH, MERCY_HADITH, SCENE_HADITH, isName, type BuiltHadith, type SahihBookSlug, type SceneHadith } from '@shared/quran/scenes/rahman';

export const OUT = 'shared/data/quran/rahmanHadith.json';

const PART = 480;
export const PAGE_CHARS = 850;

const books = new Map<SahihBookSlug, SahihText>();
export const sahihBook = (name: SahihBookSlug) => {
  if (!books.has(name)) books.set(name, JSON.parse(readFileSync(`data/hadith/sahih/${name}.json`, 'utf8')) as SahihText);
  return books.get(name)!;
};

export function builtHadith(hadith: SceneHadith): BuiltHadith {
  const found = findHadith(sahihBook(hadith.book), hadith.n);
  if (!found) throw new Error(`no ${hadith.book} ${hadith.n} in data/hadith/sahih`);
  const routes = found.hadith.routes;
  const at = hadith.route ? routes.findIndex(route => route.route === hadith.route) : 0;
  if (at < 0) throw new Error(`${hadith.book} ${hadith.n} has no route ${hadith.route}`);
  const offset = routes.slice(0, at).reduce((sum, route) => sum + route.text.length + 1, 0);
  const text = routes[at].text;
  let start = routes[at].isnadEnd ?? 0;
  let end = text.length;
  if (hadith.from) {
    const i = text.indexOf(hadith.from, start);
    if (i < 0) throw new Error(`${hadith.id}: «${hadith.from}» is not in its words`);
    start = i + hadith.from.length;
  }
  while (text[start] === ' ') start++;
  while (text[end - 1] === ' ') end--;
  const isnad = text.slice(0, start).trim();
  let [cutBefore, cutAfter] = [false, false];
  if (hadith.long) [start, end, cutBefore, cutAfter] = partAround(text, start, end);
  const words = text.slice(start, end);
  return { book: hadith.book, n: hadith.n, from: offset, to: offset + end, isnad, text: words, cutBefore, cutAfter, pageBreaks: pageBreaks(words, isnad.length) };
}

// A page may end after a full stop, a question or exclamation mark, a closing quote or a comma, never after the colon that
// opens what someone said: «فَقَالَ:» stays on the page with the words it introduces.
export const PAGE_END = /[.؟!»،]\s/g;

export function pageBreaks(text: string, isnad: number): number[] {
  const parts = Math.ceil((isnad + text.length) / PAGE_CHARS);
  if (parts < 2) return [];
  const ends = [...text.matchAll(PAGE_END)].map(match => match.index! + match[0].length);
  const share = (isnad + text.length) / parts;
  return Array.from({ length: parts - 1 }, (_, k) => {
    const aim = share * (k + 1) - isnad;
    const near = ends.reduce((best, at) => (Math.abs(at - aim) < Math.abs(best - aim) ? at : best), Infinity);
    if (!Number.isFinite(near)) throw new Error('a hadith over several pages needs a place to break at');
    return near;
  }).filter((at, k, all) => at !== all[k - 1]);
}

function partAround(text: string, start: number, end: number): [number, number, boolean, boolean] {
  const spaces = [start - 1];
  for (let i = start; i < end; i++) if (text[i] === ' ') spaces.push(i);
  spaces.push(end);
  const words = spaces.slice(0, -1).map((space, i) => [space + 1, spaces[i + 1]] as const);
  const name = words.findIndex(([s, e], i) => isName(text.slice(s, e), i ? text.slice(...words[i - 1]) : ''));
  if (name < 0) throw new Error('a part is cut around the name, and the words hold none');
  let first = name;
  let last = name;
  while (first > 0 && words[name][0] - words[first - 1][0] < PART / 3) first--;
  while (last < words.length - 1 && words[last + 1][1] - words[first][0] < PART) last++;
  return [words[first][0], words[last][1], first > 0, last < words.length - 1];
}

export const buildRahmanHadith = (): Record<string, BuiltHadith> =>
  Object.fromEntries([FATIHA_HADITH, ...SCENE_HADITH, MERCY_HADITH].map(hadith => [hadith.id, builtHadith(hadith)]));
