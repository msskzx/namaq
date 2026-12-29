import { isBookmarked, readBookmarks, replaceBookmarks, subscribeBookmarks, type Bookmark, type BookPlace } from './bookmarks';
import { readerParagraphId } from './savedIds';
import { keyStore } from './storage';
import type { ReaderBookId, Spot } from './bookReader';

// see docs/plans/book-reader.md
export type QuranFasila = { key: string; page: number };
export type BookFasila = Spot & { part: number; page: number };
export type Fasilas = { quran?: QuranFasila } & Partial<Record<ReaderBookId, BookFasila>>;

const isObject = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);
const parseObject = <T>(raw: string | null): T => {
  try { const value = raw ? JSON.parse(raw) : {}; return (isObject(value) ? value : {}) as T; } catch { return {} as T; }
};

const isSpot = (value: unknown) => isObject(value) && typeof value.entry === 'number' && typeof value.at === 'number' && typeof value.page === 'number';
const fasilaStore = keyStore<Fasilas>('reading-fasila', raw => Object.fromEntries(Object.entries(parseObject<Record<string, unknown>>(raw))
  .filter(([book, value]) => (book === 'quran' ? isObject(value) && typeof value.key === 'string' && typeof value.page === 'number' && value.page >= 1 && value.page <= 604 : isSpot(value)))) as Fasilas);
export const readFasilas = fasilaStore.read;
export const subscribeFasilas = fasilaStore.subscribe;
const NO_FASILAS: Fasilas = {};
export const serverFasilas = () => NO_FASILAS;

export function setQuranFasila(fasila: QuranFasila | null) {
  const next: Fasilas = { ...readFasilas() };
  if (fasila) next.quran = fasila;
  else delete next.quran;
  fasilaStore.write(JSON.stringify(next));
}

export const continuePage = (fasilas: Fasilas, lastPage: number): { page: number; fasila: boolean } =>
  fasilas.quran ? { page: fasilas.quran.page, fasila: true } : { page: lastPage, fasila: false };

export type ReaderPlace = { page: number; reading?: number };
export const readingPage = ({ page, reading }: ReaderPlace) => reading ?? page;
export const placeAfter = (before: ReaderPlace | undefined, page: number, memorizing: boolean): ReaderPlace => {
  if (memorizing) return { page, reading: before ? readingPage(before) : page };
  return before?.reading !== undefined && before.page === page ? { page, reading: before.reading } : { page };
};

const memorizeStore = keyStore<number | null>('memorize-page', raw => { const page = Number(raw); return Number.isInteger(page) && page >= 1 && page <= 604 ? page : null; });
export const readMemorizePage = memorizeStore.read;
export const subscribeMemorizePage = memorizeStore.subscribe;
export const serverMemorizePage = () => null;
export const setMemorizePage = (page: number | null) => memorizeStore.write(page === null ? '' : String(page));

export function setBookFasila(book: ReaderBookId, fasila: BookFasila | null) {
  const next: Fasilas = { ...readFasilas() };
  if (fasila) next[book] = fasila;
  else delete next[book];
  fasilaStore.write(JSON.stringify(next));
}

export type SavedParagraph = Spot & { book: ReaderBookId; part: number; page: number; text: string; savedAt: number };

const isPlace = (value: unknown): value is BookPlace => isObject(value) && typeof value.book === 'string'
  && ['entry', 'at', 'part', 'page'].every(field => typeof value[field] === 'number');
let paragraphs: { list: Bookmark[]; out: SavedParagraph[] } | null = null;
export function readSavedParagraphs(): SavedParagraph[] {
  const list = readBookmarks();
  if (paragraphs?.list !== list) {
    paragraphs = { list, out: list.flatMap(item => (isPlace(item.paragraph) ? [{ ...item.paragraph, book: item.paragraph.book as ReaderBookId, text: item.text, savedAt: item.savedAt }] : [])) };
  }
  return paragraphs.out;
}
export const subscribeSavedParagraphs = subscribeBookmarks;
const NO_SAVED: SavedParagraph[] = [];
export const serverSavedParagraphs = () => NO_SAVED;

export function toggleSavedParagraph({ book, entry, at, part, page, text }: Omit<SavedParagraph, 'savedAt'>): boolean {
  const id = readerParagraphId(book, entry, at);
  if (isBookmarked(id)) {
    replaceBookmarks(item => item.id === id);
    return false;
  }
  replaceBookmarks(() => false, { id, text, href: '', paragraph: { book, entry, at, part, page } });
  return true;
}

const lastStore = keyStore<Partial<Record<ReaderBookId, Spot>>>('book-last', parseObject);
export const lastBookSpot = (book: ReaderBookId): Spot | undefined => {
  const spot = lastStore.read()[book];
  return spot && typeof spot.entry === 'number' && typeof spot.at === 'number' ? spot : undefined;
};
export const setLastBookSpot = (book: ReaderBookId, spot: Spot) => lastStore.write(JSON.stringify({ ...lastStore.read(), [book]: spot }));
