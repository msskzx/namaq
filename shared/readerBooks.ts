import { num } from './quran/arabicNumber';
import type { UkbariData } from './quran/irab';
import type { KashshafData } from './quran/kashshaf';
import { aimWords, type BookEntry, type PageBreak, type ReaderBookId } from './bookReader';

// see docs/plans/book-reader.md
export const READER_BOOKS: ReaderBookId[] = ['sadi', 'ukbari', 'kashshaf', 'iskafi', 'kirmani', 'zubayr', 'siyar', 'itqan', 'gharib', 'mufradat'];
export const isReaderBook = (value: unknown): value is ReaderBookId => READER_BOOKS.includes(value as ReaderBookId);

export const kashshafEntries = (data: KashshafData): BookEntry[] => data.entries.map(([surah, from, to, , , , text]) => ({ surah, from, to, text }));
export const ukbariEntries = (data: UkbariData): BookEntry[] => data.entries.map(([surah, ayah, , , , text]) => ({ surah, from: ayah, to: ayah, text }));

export type MutashabihBookData = { source: { book: number; sha: string }; entries: [surah: number, text: string][]; breaks: PageBreak[] };
export const mutashabihEntries = (data: MutashabihBookData): BookEntry[] => data.entries.map(([surah, text]) => ({ surah, from: 0, to: 0, text }));

type HeadedBookData<Source> = { source: Source; entries: [volume: number, head: string, text: string][]; breaks: PageBreak[] };
export type SiyarBookData = HeadedBookData<{ title: string; author: string; editor: string; publisher: string; url: string }>;
export type ItqanBookData = HeadedBookData<{ book: number; sha: string }>;
export const headedEntries = (data: HeadedBookData<unknown>): BookEntry[] => data.entries.map(([, head, text]) => ({ surah: 0, from: 0, to: 0, text, head }));
const SIYAR_VOLUMES: Record<number, string> = { 1: 'السيرة ١', 2: 'السيرة ٢', 3: 'الخلفاء' };
export const siyarVolumeName = (part: number) => SIYAR_VOLUMES[part] ?? `ج ${num(part - 3)}`;
export const siyarPlace = (volume: number, page: number) => `${volume}:${page}`;

export const volumeName = (book: ReaderBookId, part: number) => (book === 'siyar' ? SIYAR_VOLUMES[part] ?? `الجزء ${num(part - 3)}` : `الجزء ${num(part)}`);
type Printed = { part: number; page: number };
export function placeNames(book: ReaderBookId, { from, to, volumes }: { from: Printed; to: Printed; volumes: boolean }): string[] {
  if (from.part !== to.part) return [`${volumeName(book, from.part)}، ص ${num(from.page)}`, `إلى ${volumeName(book, to.part)}، ص ${num(to.page)}`];
  return [...(volumes ? [volumeName(book, from.part)] : []), `ص ${from.page === to.page ? num(from.page) : `${num(from.page)}–${num(to.page)}`}`];
}

const QURANPEDIA: Partial<Record<ReaderBookId, number>> = { sadi: 3, kashshaf: 346, ukbari: 309 };
const SHAMELA: Partial<Record<ReaderBookId, number>> = { kirmani: 3580, iskafi: 1340, zubayr: 1419, siyar: 10906, itqan: 11728, gharib: 3259, mufradat: 23636 };
export const quranpediaPage = (book: ReaderBookId, part: number, page: number) =>
  SHAMELA[book] ? `https://shamela.ws/book/${SHAMELA[book]}` : `https://quranpedia.net/book/${QURANPEDIA[book]}/${part}/${page}`;

const CITED: Record<string, ReaderBookId> = { K: 'kirmani', I: 'iskafi', G: 'zubayr' };
export function citationInBook(citation: { id: string; locator: string; quote?: string }): { book: ReaderBookId; printed: string; words?: string } | null {
  const book = CITED[citation.id[0]];
  const page = citation.locator.match(/ص\s*(\d+)/);
  return book && page ? { book, printed: `${citation.locator.match(/ج\s*(\d+)/)?.[1] ?? 1}:${page[1]}`, ...(citation.quote && { words: aimWords(citation.quote) }) } : null;
}
export const pageName = (book: ReaderBookId, part: number, page: number) => (book === 'kashshaf' || book === 'itqan' ? `${num(part)}/${num(page)}` : book === 'siyar' ? `${siyarVolumeName(part)}، ص ${num(page)}` : `ص ${num(page)}`);
