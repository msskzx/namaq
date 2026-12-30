import { aimWords, type ReaderBookId } from './bookReader';
import { siyarPlace } from './readerBooks';
import type { SahihSlug } from './sahih';
import { siyarPlaceOf } from './siyarPages';

export type InBook = { book: ReaderBookId; printed: string; words?: string } | { book: ReaderBookId; ayah: string } | { book: SahihSlug; n: number } | { book: 'forty'; n: number } | { book: 'mukhtar'; at: number };

const QURANPEDIA: Record<string, ReaderBookId> = { 3: 'sadi', 346: 'kashshaf' };

export function inBookOf(url: string, quote = ''): InBook | undefined {
  const hadith = /^https:\/\/sunnah\.com\/(bukhari|muslim):(\d+)$/.exec(url);
  if (hadith) return { book: hadith[1] as SahihSlug, n: Number(hadith[2]) };
  const words = quote ? { words: aimWords(quote) } : {};
  const siyar = /^https:\/\/shamela\.ws\/book\/10906\/(\d+)$/.exec(url);
  const place = siyar ? siyarPlaceOf(Number(siyar[1])) : undefined;
  if (place) return { book: 'siyar', printed: siyarPlace(place.volume, place.page), ...words };
  const page = /^https:\/\/quranpedia\.net\/book\/(\d+)\/(\d+)\/(\d+)$/.exec(url);
  const book = page ? QURANPEDIA[page[1]] : undefined;
  return page && book ? { book, printed: `${page[2]}:${page[3]}`, ...words } : undefined;
}

const SITES: Record<string, string> = { 'shamela.ws': 'المكتبة الشاملة', 'quranpedia.net': 'الموسوعة القرآنية', 'quranpedia.app': 'الموسوعة القرآنية' };
export function siteOf(url: string): string {
  const host = /^https?:\/\/(?:www\.)?([^/]+)/.exec(url)?.[1] ?? url;
  return SITES[host] ?? host;
}
