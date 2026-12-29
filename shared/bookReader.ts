import { num } from './quran/arabicNumber';
import { namesApart } from './quran/joinedNames';
import { passage, type Passage } from './bookText';

// see docs/plans/book-reader.md
export type ReaderBookId = 'sadi' | 'kashshaf' | 'ukbari' | 'kirmani' | 'iskafi' | 'zubayr' | 'siyar' | 'itqan' | 'gharib' | 'mufradat';
export type BookEntry = { surah: number; from: number; to: number; text: string; head?: string };
export type PageBreak = [number, number, number, number];
export type Slice = { entry: number; from: number; to: number };
export type BookPage = { part: number; page: number; slices: Slice[] };
export type Spot = { entry: number; at: number };

export function bookPagesOf(entries: BookEntry[], breaks: PageBreak[]): BookPage[] {
  if (!entries.length) return [];
  const sorted = [...breaks].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const starts = sorted.length ? sorted : [[0, 0, 1, 1] as PageBreak];
  return starts.map(([entry, at, part, page], i) => {
    const next = starts[i + 1];
    const from: Spot = i === 0 ? { entry: 0, at: 0 } : { entry, at };
    const to: Spot = next ? { entry: next[0], at: next[1] } : { entry: entries.length - 1, at: entries[entries.length - 1].text.length };
    const slices: Slice[] = [];
    for (let e = from.entry; e <= to.entry; e++) {
      const start = e === from.entry ? from.at : 0;
      const end = e === to.entry ? to.at : entries[e].text.length;
      if (end > start) slices.push({ entry: e, from: start, to: end });
    }
    return { part, page, slices };
  });
}

const before = (a: Spot, b: Spot) => a.entry < b.entry || (a.entry === b.entry && a.at < b.at);

export function pageOfSpot(pages: BookPage[], spot: Spot): number {
  let lo = 0;
  for (let hi = pages.length - 1; lo < hi;) {
    const mid = (lo + hi + 1) >> 1;
    const first = pages[mid].slices[0];
    if (!first || before(spot, { entry: first.entry, at: first.from })) hi = mid - 1;
    else lo = mid;
  }
  return lo;
}

export function entryOfAyah(entries: BookEntry[], surah: number, ayah: number): number {
  const holds = entries.findIndex(entry => entry.surah === surah && entry.from <= ayah && ayah <= entry.to);
  if (holds >= 0) return holds;
  let found = 0;
  entries.forEach((entry, i) => {
    const best = entries[found];
    const before = entry.surah < surah || (entry.surah === surah && entry.from <= ayah);
    if (before && (entry.surah > best.surah || (entry.surah === best.surah && entry.from > best.from))) found = i;
  });
  return found;
}

export function paragraphsOf(text: string, slice: Slice): { at: number; end: number }[] {
  const out: { at: number; end: number }[] = [];
  let at = slice.from;
  while (at < slice.to) {
    const stop = text.indexOf('\n', at);
    const end = stop < 0 || stop >= slice.to ? slice.to : stop;
    if (text.slice(at, end).trim()) out.push({ at, end });
    at = end + 1;
  }
  return out;
}

export function paragraphWords(book: ReaderBookId, entries: readonly BookEntry[], entry: number, at: number, end: number): { words: Passage; open: boolean } {
  const text = entries[entry].text;
  const quote = at > 0 ? text.lastIndexOf('﴿', at - 1) : -1;
  return { words: passage(book, entry, text.slice(at, end).replaceAll('\n', ' '), at > 0 || end < text.length), open: quote >= 0 && text.lastIndexOf('﴾', at - 1) < quote };
}

const SENTENCE_ENDS = /[.،؛؟!]\s/g;
const NEAR = 0.15;
const AYAH_REACH = 0.5;

function outsideAyat(text: string, at: number, end: number): number[] {
  let quoted = at > 0 && text.lastIndexOf('﴿', at - 1) > text.lastIndexOf('﴾', at - 1);
  const places: number[] = [];
  for (let i = at; i < end; i++) {
    if (text[i] === '﴿') quoted = true;
    else if (text[i] === '﴾') quoted = false;
    else if (/\s/.test(text[i]) && (!quoted || text[i - 1] === '*')) places.push(i + 1);
  }
  return places;
}

export function splitParagraph(text: string, at: number, end: number, count: number): { at: number; end: number }[] {
  const parts: { at: number; end: number }[] = [];
  const words = [...text.slice(at, end).matchAll(/\s/g)].map(found => at + found.index + 1);
  const outside = outsideAyat(text, at, end);
  const free = new Set(outside);
  const stops = [...text.slice(at, end).matchAll(SENTENCE_ENDS)].map(found => at + found.index + found[0].length).filter(place => free.has(place));
  let from = at;
  for (let left = count; left > 1; left--) {
    const share = (end - from) / left;
    const wanted = from + share;
    const closest = (places: number[], reach: number) => places.filter(place => place > from && place < end && Math.abs(place - wanted) <= share * reach)
      .sort((a, b) => Math.abs(a - wanted) - Math.abs(b - wanted))[0];
    const cut = closest(stops, NEAR) ?? closest(outside, AYAH_REACH) ?? closest(words, Infinity);
    if (cut === undefined) break;
    parts.push({ at: from, end: cut });
    from = cut;
  }
  return [...parts, { at: from, end }];
}

const CLOSED = /[.؟?!"»)\]﴾}*]\s*$/;
const INTRODUCES = /:\s*$/;
const VERSE = /\S \.\.\.\s*\S/;
const FULL_LINE = 60;

// see docs/plans/book-reader.md
function goesOn(entry: BookEntry, breaks: ReadonlySet<number>, stop: number): boolean {
  const { text, head } = entry;
  const line = text.slice(text.lastIndexOf('\n', stop - 1) + 1, stop);
  const after = text.indexOf('\n', stop + 1);
  const next = text.slice(stop + 1, after < 0 ? text.length : after);
  if (!line || !next || CLOSED.test(line) || VERSE.test(line) || VERSE.test(next) || head?.endsWith(line)) return false;
  return breaks.has(stop + 1) || (line.length > FULL_LINE && !INTRODUCES.test(line));
}

export function paragraphAt(book: ReaderBookId, entries: readonly BookEntry[], pages: readonly BookPage[], spot: Spot): { at: number; end: number } {
  const entry = entries[spot.entry];
  const { text } = entry;
  const breaks = new Set(book === 'siyar' ? pages.flatMap(page => page.slices.filter(slice => slice.entry === spot.entry).map(slice => slice.from)) : []);
  const joined = (stop: number) => book === 'siyar' && goesOn(entry, breaks, stop);
  let start = spot.at > 0 ? text.lastIndexOf('\n', spot.at - 1) : -1;
  while (start > 0 && joined(start)) start = text.lastIndexOf('\n', start - 1);
  let stop = text.indexOf('\n', spot.at);
  while (stop >= 0 && joined(stop)) stop = text.indexOf('\n', stop + 1);
  return { at: start + 1, end: stop < 0 ? text.length : stop };
}

type Printed = { part: number; page: number };

export function printedPlace(book: ReaderBookId, entries: readonly BookEntry[], pages: BookPage[], spot: Spot): { from: Printed; to: Printed; volumes: boolean } {
  const { at, end } = paragraphAt(book, entries, pages, spot);
  const printed = (place: number) => { const { part, page } = pages[pageOfSpot(pages, { entry: spot.entry, at: place })]; return { part, page }; };
  return { from: printed(at), to: printed(Math.max(at, end - 1)), volumes: pages.some(page => page.part !== pages[0].part) };
}

export function runsIn(text: string, from: number, to: number): { text: string; quran: boolean }[] {
  const runs: { text: string; quran: boolean }[] = [];
  const open = text.lastIndexOf('﴿', from);
  let quran = open >= 0 && open < from && text.lastIndexOf('﴾', from - 1) < open;
  let at = from;
  while (at < to) {
    const mark = text.indexOf(quran ? '﴾' : '﴿', at);
    const end = mark < 0 || mark >= to ? to : quran ? mark + 1 : mark;
    if (end > at) runs.push({ text: text.slice(at, end), quran });
    at = end;
    quran = !quran;
  }
  return runs;
}

export const entryLabel = (entry: Pick<BookEntry, 'from' | 'to'>, surahName: string) =>
  !entry.from ? surahName : `${surahName} ${entry.from === entry.to ? num(entry.from) : `${num(entry.from)}–${num(entry.to)}`}`;

export const opensPassage = (book: ReaderBookId, entry: BookEntry, previous: BookEntry | undefined) =>
  !previous || previous.surah !== entry.surah || (book !== 'gharib' && !(book === 'ukbari' && previous.from === entry.from));

export const passageLabel = (book: ReaderBookId, entry: BookEntry, surahName: string) => (book === 'gharib' ? surahName : entryLabel(entry, surahName));

export const entryAyah = (entry: Pick<BookEntry, 'surah' | 'from'>): string | null => (entry.surah ? `${entry.surah}:${entry.from || 1}` : null);

export function pageOfPrinted(pages: BookPage[], part: number, page: number): number {
  let found = 0;
  pages.forEach((item, i) => { if (item.part < part || (item.part === part && item.page <= page)) found = i; });
  return found;
}

function fold(char: string): string {
  if (/[ً-ٰٟـ]/.test(char)) return '';
  if (/[أإآٱ]/.test(char)) return 'ا';
  if (char === 'ى' || char === 'ئ') return 'ي';
  if (char === 'ة') return 'ه';
  if (char === 'ؤ') return 'و';
  return /[ء-ي]/.test(char) ? char : '';
}

export function skeletonOf(text: string): { letters: string; at: number[] } {
  let letters = '';
  const at: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const letter = fold(text[i]);
    if (letter) { letters += letter; at.push(i); }
  }
  return { letters, at };
}

export type Aim = { head?: string; words?: string };
const AIM_LETTERS = 30;
const SPELLED_SIGNS = /[…\uFD40-\uFD4F\uFDFB\uFDFE\uFDFF]/;
const EDITOR_NUMBERS = /\s+\S*[0-9٠-٩]/;

export function aimWords(quote: string): string {
  const lead = quote.split(SPELLED_SIGNS)[0].split(EDITOR_NUMBERS)[0];
  const { at } = skeletonOf(lead);
  return at.length > AIM_LETTERS ? lead.slice(0, at[AIM_LETTERS - 1] + 1) : lead;
}

export function spotOnPage(entries: readonly BookEntry[], pages: readonly BookPage[], page: number, aim: Aim): Spot | null {
  const spans = new Map<number, Slice>();
  for (const slice of [...(pages[page]?.slices ?? []), ...(pages[page + 1]?.slices ?? [])]) {
    const known = spans.get(slice.entry);
    spans.set(slice.entry, known ? { ...known, to: slice.to } : slice);
  }
  const { head } = aim;
  const titled = head ? pages[page]?.slices.find(slice => slice.from === 0 && entries[slice.entry].head?.startsWith(head)) : undefined;
  if (titled) return { entry: titled.entry, at: 0 };
  const wanted = skeletonOf(aimWords(aim.words ?? '')).letters;
  if (wanted.length < 3) return null;
  for (const span of spans.values()) {
    const text = entries[span.entry].text;
    const { letters, at } = skeletonOf(text.slice(span.from, span.to));
    const found = letters.indexOf(wanted);
    if (found >= 0) return { entry: span.entry, at: Math.max(span.from, text.lastIndexOf('\n', span.from + at[found]) + 1) };
  }
  return null;
}

const MARKS = '[\\u064B-\\u065F\\u0670\\u0640\\u06D6-\\u06ED]*';
const LETTERS: Record<string, string> = { 'ا': '[اأإآٱ]', 'أ': '[اأإآٱ]', 'إ': '[اأإآٱ]', 'آ': '[اأإآٱ]', 'ٱ': '[اأإآٱ]', 'ه': '[هة]', 'ة': '[هة]', 'ي': '[يى]', 'ى': '[يى]' };
const WORD_BEGINS = `(?<=(?:^|[^ء-ي\\u064B-\\u065F\\u0670\\u0640])(?:[وفبلك]${MARKS})?)`;
const escape = (c: string) => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function searchPattern(query: string): RegExp | null {
  const letters = [...query.replace(new RegExp(MARKS, 'g'), '').trim().replace(/\s+/g, ' ')];
  if (letters.filter(c => c !== ' ').length < 2) return null;
  const written = (text: string) => `${[...text].map(c => (c === ' ' ? '\\s+' : LETTERS[c] ?? escape(c))).join(MARKS)}${MARKS}`;
  const typed = letters.join('');
  const apart = namesApart(typed);
  return new RegExp(apart ? `${written(typed)}|${WORD_BEGINS}${written(apart)}` : written(typed), 'g');
}

export type BookHit = { page: number; entry: number; at: number; length: number; before: string; match: string; after: string };

export function searchBook(entries: BookEntry[], pages: BookPage[], query: string, limit = 200): { hits: BookHit[]; more: boolean } {
  const pattern = searchPattern(query);
  const hits: BookHit[] = [];
  if (!pattern) return { hits, more: false };
  for (let entry = 0; entry < entries.length; entry++) {
    const text = entries[entry].text;
    pattern.lastIndex = 0;
    for (let m; (m = pattern.exec(text));) {
      if (hits.length === limit) return { hits, more: true };
      const at = m.index;
      const start = Math.max(0, text.lastIndexOf(' ', Math.max(0, at - 40)));
      const stop = text.indexOf(' ', Math.min(text.length, at + m[0].length + 40));
      hits.push({
        page: pageOfSpot(pages, { entry, at }), entry, at, length: m[0].length,
        before: `${start > 0 ? '…' : ''}${text.slice(start, at).replace(/\s+/g, ' ').trimStart()}`,
        match: m[0],
        after: `${text.slice(at + m[0].length, stop < 0 ? text.length : stop).replace(/\s+/g, ' ')}${stop < 0 ? '' : '…'}`,
      });
    }
  }
  return { hits, more: false };
}
