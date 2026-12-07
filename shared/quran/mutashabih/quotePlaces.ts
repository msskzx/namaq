import type { MutashabihBookData } from '../../readerBooks';
import type { AnswerBook } from './bookAnswer';

export type QuotePlace = [entry: number, parts: [from: number, text: string][]];
export type QuotePlaces = { cited: string[]; places: Record<string, QuotePlace> };

const SIGNS: Record<string, string> = { '﵇': 'عليه السلام', 'ﷺ': 'صلى الله عليه وسلم', '﵁': 'رضي الله عنه', '﷾': 'سبحانه وتعالى', '﵎': 'تبارك وتعالى', '﷿': 'عز وجل', '﵀': 'رحمه الله' };
const SIGN = new RegExp(`[${Object.keys(SIGNS).join('')}]`, 'g');
const EDITOR_REF = /\(\s*[ء-ي ]+:\s*[٠-٩0-9]+(?:\s*[-–]\s*[٠-٩0-9]+)?\s*\)|[ء-ي]+:\s*[٠-٩0-9]+(?:\s*[-–]\s*[٠-٩0-9]+)?/g;
const fold = (word: string) => word.replace(/[ً-ٰٟـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/[ىئ]/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/[^ء-ي]/g, '');

type Word = { folded: string; from: number; to: number };
const wordsOf = (text: string): Word[] => [...text.matchAll(/\S+/g)].flatMap(found => found[0].replace(SIGN, sign => ` ${SIGNS[sign]} `).split(/\s+/)
  .map(word => ({ folded: fold(word), from: found.index, to: found.index + found[0].length }))).filter(word => word.folded);
const quoteWords = (piece: string) => wordsOf(piece.replace(EDITOR_REF, ' ')).map(word => word.folded);

const LOOK = 12;
const GAP = 8;
const RUN = 3;
const SKIP = 6;
const HELD = 0.8;

type Book = { words: Word[]; heads: Map<string, number[]> };
const cache = new WeakMap<MutashabihBookData, Book[]>();
const bookOf = (data: MutashabihBookData): Book[] => {
  let known = cache.get(data);
  if (!known) {
    known = data.entries.map(([, text]) => {
      const words = wordsOf(text);
      const heads = new Map<string, number[]>();
      for (let at = 0; at + RUN <= words.length; at++) {
        const key = words.slice(at, at + RUN).map(word => word.folded).join(' ');
        heads.set(key, [...(heads.get(key) ?? []), at]);
      }
      return { words, heads };
    });
    cache.set(data, known);
  }
  return known;
};

function follow(quote: string[], book: Word[], at: number, from: number): number[] {
  const matched: number[] = [];
  let next = at;
  for (const word of quote.slice(from)) {
    const found = book.slice(next, next + LOOK).findIndex(each => each.folded === word);
    if (found >= 0) { matched.push(next + found); next += found + 1; }
  }
  return matched;
}

const runsOf = (matched: number[]): number[][] => matched.reduce<number[][]>((runs, at) => {
  const last = runs[runs.length - 1];
  if (last && at - last[last.length - 1] <= GAP) last.push(at);
  else runs.push([at]);
  return runs;
}, []);

const kept = (matched: number[]) => runsOf(matched).filter(run => run.length >= RUN).flat();

type Found = { entry: number; matched: number[] };

function placeOf(piece: string, data: MutashabihBookData): Found | null {
  const quote = quoteWords(piece);
  if (quote.length < RUN) return null;
  let best: Found | null = null;
  bookOf(data).forEach(({ words, heads }, entry) => {
    for (let skip = 0; skip <= Math.min(SKIP, quote.length - RUN); skip++) {
      for (const at of heads.get(quote.slice(skip, skip + RUN).join(' ')) ?? []) {
        const matched = kept(follow(quote, words, at, skip));
        if (!best || matched.length > best.matched.length) best = { entry, matched };
      }
    }
  });
  const found = best as Found | null;
  return found && found.matched.length >= HELD * quote.length ? found : null;
}

const runAt = (book: Word[], words: string[], from: number) => {
  for (let at = from; at + words.length <= book.length; at++) if (words.every((word, i) => book[at + i].folded === word)) return at;
  return -1;
};

function namedPlace(pieces: string[], named: string, data: MutashabihBookData): Found[] | null {
  const head = quoteWords(named);
  for (const [entry, { words: book }] of bookOf(data).entries()) {
    let next = runAt(book, head, 0);
    if (next < 0) continue;
    const found = pieces.map(piece => {
      const words = quoteWords(piece);
      const at = runAt(book, words, next);
      if (at < 0) return null;
      next = at + words.length;
      return { entry, matched: words.map((_, i) => at + i) };
    });
    if (found.every(each => each)) return found as Found[];
  }
  return null;
}

const namedOf = (locator: string) => /قوله:\s*([^،;]+)/.exec(locator)?.[1].trim();

function whole(text: string, from: number, to: number): [number, number] {
  const opened = text.lastIndexOf('﴿', from);
  if (opened >= 0 && text.lastIndexOf('﴾', from) < opened) from = opened;
  const open = text.lastIndexOf('﴿', to - 1);
  if (open >= from && text.indexOf('﴾', open) >= to) to = text.indexOf('﴾', open) + 1;
  return [from, to];
}

export function quotePlace(quote: string, locator: string, data: MutashabihBookData): QuotePlace | null {
  const pieces = quote.split(/…|\.\.\./).filter(piece => fold(piece));
  const named = namedOf(locator);
  const short = pieces.some(piece => quoteWords(piece).length < RUN);
  const found = short ? (named ? namedPlace(pieces, named, data) : null) ?? [] : pieces.map(piece => placeOf(piece, data));
  if (!found.length || found.some(each => !each) || new Set(found.map(each => each!.entry)).size > 1) return null;
  const entry = found[0]!.entry;
  const text = data.entries[entry][1];
  const book = bookOf(data)[entry].words;
  const matched = (found as Found[]).flatMap(each => each.matched);
  if (matched.some((at, i) => i > 0 && at <= matched[i - 1])) return null;
  const spans = runsOf(matched).map(run => whole(text, book[run[0]].from, book[run[run.length - 1]].to));
  const joined = spans.reduce<[number, number][]>((all, span) => {
    const last = all[all.length - 1];
    if (last && span[0] <= last[1]) last[1] = Math.max(last[1], span[1]);
    else all.push([...span]);
    return all;
  }, []);
  return [entry, joined.map(([from, to]) => [from, text.slice(from, to)])];
}

export function quotePlaces(citations: readonly { id: string; quote: string; locator: string }[], books: Record<AnswerBook, MutashabihBookData>): QuotePlaces {
  const cited = citations.filter(citation => books[citation.id[0] as AnswerBook]);
  const places: QuotePlaces['places'] = {};
  for (const citation of cited) {
    const place = quotePlace(citation.quote, citation.locator, books[citation.id[0] as AnswerBook]);
    if (place) places[citation.id] = place;
  }
  return { cited: cited.map(citation => citation.id), places };
}
