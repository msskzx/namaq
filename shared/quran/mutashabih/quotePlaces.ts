import type { MutashabihBookData } from '../../readerBooks';
import type { AnswerBook } from './bookAnswer';

export type QuotePlace = [entry: number, parts: [from: number, text: string][]];
export type QuotePlaces = { cited: string[]; places: Record<string, QuotePlace> };

const SIGNS: Record<string, string> = { '﵇': 'عليه السلام', 'ﷺ': 'صلى الله عليه وسلم', '﵁': 'رضي الله عنه', '﷾': 'سبحانه وتعالى', '﵎': 'تبارك وتعالى', '﷿': 'عز وجل', '﵀': 'رحمه الله' };
const fold = (word: string) => word.replace(/[ً-ٰٟـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/[ىئ]/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/[^ء-ي]/g, '');

type Word = { folded: string; from: number; to: number };
const SIGN = new RegExp(`[${Object.keys(SIGNS).join('')}]`, 'g');
const wordsOf = (text: string): Word[] => [...text.matchAll(/\S+/g)].flatMap(found => found[0].replace(SIGN, sign => ` ${SIGNS[sign]} `).split(/\s+/)
  .map(word => ({ folded: fold(word), from: found.index, to: found.index + found[0].length }))).filter(word => word.folded);

const LOOK = 12;
const GAP = 8;
const START = 3;
const SKIP = 6;
const HELD = 0.8;

const cache = new WeakMap<MutashabihBookData, Word[][]>();
const bookWords = (data: MutashabihBookData) => {
  let known = cache.get(data);
  if (!known) { known = data.entries.map(([, text]) => wordsOf(text)); cache.set(data, known); }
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

const runAt = (book: Word[], words: string[], from: number) => {
  for (let at = from; at + words.length <= book.length; at++) if (words.every((word, i) => book[at + i].folded === word)) return at;
  return -1;
};

function namedPlace(pieces: string[], named: string, data: MutashabihBookData): { entry: number; matched: number[] }[] | null {
  const head = wordsOf(named).map(word => word.folded);
  for (const [entry, book] of bookWords(data).entries()) {
    let next = runAt(book, head, 0);
    if (next < 0) continue;
    const found = pieces.map(piece => {
      const words = wordsOf(piece).map(word => word.folded);
      const at = runAt(book, words, next);
      if (at < 0) return null;
      next = at + words.length;
      return { entry, matched: words.map((_, i) => at + i) };
    });
    if (found.every(each => each)) return found as { entry: number; matched: number[] }[];
  }
  return null;
}

function placeOf(piece: string, data: MutashabihBookData): { entry: number; matched: number[] } | null {
  const quote = wordsOf(piece).map(word => word.folded);
  if (quote.length < START) return null;
  let best: { entry: number; matched: number[] } | null = null;
  bookWords(data).forEach((book, entry) => {
    for (let skip = 0; skip <= Math.min(SKIP, quote.length - START); skip++) {
      const head = quote.slice(skip, skip + START);
      for (let at = 0; at + START <= book.length; at++) {
        if (!head.every((word, i) => book[at + i].folded === word)) continue;
        const matched = follow(quote, book, at, skip);
        if (!best || matched.length > best.matched.length) best = { entry, matched };
      }
    }
  });
  return best && (best as { matched: number[] }).matched.length >= HELD * quote.length ? best : null;
}

const namedOf = (locator: string) => /قوله:\s*([^،;]+)/.exec(locator)?.[1].trim();

export function quotePlace(quote: string, locator: string, data: MutashabihBookData): QuotePlace | null {
  const pieces = quote.split(/…|\.\.\./).filter(piece => fold(piece));
  const named = namedOf(locator);
  const short = pieces.some(piece => wordsOf(piece).length < START);
  const found = short ? (named ? namedPlace(pieces, named, data) : null) ?? [] : pieces.map(piece => placeOf(piece, data));
  if (!found.length || found.some(each => !each) || new Set(found.map(each => each!.entry)).size > 1) return null;
  const entry = found[0]!.entry;
  const text = data.entries[entry][1];
  const book = bookWords(data)[entry];
  const matched = (found as { matched: number[] }[]).flatMap(each => each.matched);
  if (matched.some((at, i) => i > 0 && at <= matched[i - 1])) return null;
  const parts: [number, string][] = [];
  let start = matched[0];
  matched.forEach((at, i) => {
    const end = matched[i + 1];
    if (end !== undefined && end - at <= GAP) return;
    parts.push([book[start].from, text.slice(book[start].from, book[at].to)]);
    start = end;
  });
  return [entry, parts];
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
