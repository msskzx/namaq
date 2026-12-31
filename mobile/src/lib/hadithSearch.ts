import type { FortyEntry } from '@shared/hadith';
import type { SahihSlug } from '@shared/sahih';
import { westernDigits } from '@shared/quran/surahSearch';
import { search } from '@shared/search/search';
import { bookDirectory } from './bookDirectory';
import { fortyEntry } from './hadith';
import { isSahihSlug, sahihIndex, SAHIH_SLUGS } from './sahih';

export type ReportHit = { book: SahihSlug; n: number; part?: number };
export type BabHit = ReportHit & { kitab: number; bab: number };

const FORTY = 'forty';

export const isTypedNumber = (query: string) => /^\d+$/.test(westernDigits(query));

const holdsNumber = (kind: string, n: number) => !!(isSahihSlug(kind) ? n > 0 && sahihIndex(kind).numbers.some(group => group.includes(n)) : fortyEntry(n));

async function textsFound(query: string, kinds: string[], limit?: number): Promise<{ kind: string; n: number; part?: number }[]> {
  if (isTypedNumber(query)) {
    const n = Number(westernDigits(query));
    return kinds.filter(kind => holdsNumber(kind, n)).map(kind => ({ kind, n }));
  }
  const groups = await search(bookDirectory().db, 'hadith', { query, kinds, limit });
  return groups.flatMap(({ kind, hits }) => hits.map(({ ref, order, part }) => ({ kind, n: Number(ref), order, part }))).sort((a, b) => a.order - b.order);
}

async function headingsFound(query: string, kinds: string[], limit?: number) {
  const groups = await search(bookDirectory().db, 'entry', { query, kinds, limit });
  return groups.flatMap(({ kind, hits }) => hits.map(({ ref }) => {
    const [book, kitab, bab] = ref.split('/');
    return { kind, book: book as SahihSlug, kitab: Number(kitab), bab: Number(bab) };
  }));
}

const fortyEntries = (hits: { n: number }[]): FortyEntry[] => hits.flatMap(({ n }) => fortyEntry(n) ?? []);

export const fortyFound = async (query: string) => fortyEntries(await textsFound(query, [FORTY]));

export async function babsFound(query: string, limit?: number): Promise<BabHit[]> {
  return (await headingsFound(query, ['bab'], limit)).map(({ book, kitab, bab }) =>
    ({ book, kitab, bab, n: sahihIndex(book).kitabs.find(each => each.n === kitab)!.babs[bab].from }));
}

export async function kitabsHolding(slug: SahihSlug, query: string): Promise<Map<number, number[]>> {
  const headings = (await headingsFound(query, ['kitab', 'bab'])).filter(({ book }) => book === slug);
  const found = new Map<number, number[]>(headings.filter(({ kind }) => kind === 'kitab').map(({ kitab }) => [kitab, []]));
  const named = new Set(found.keys());
  for (const { kitab, bab } of headings) if (!named.has(kitab)) found.set(kitab, [...found.get(kitab) ?? [], bab].sort((a, b) => a - b));
  return found;
}

export async function reportsInBook(book: SahihSlug, query: string): Promise<ReportHit[]> {
  return (await textsFound(query, [book])).map(({ n, part }) => ({ book, n, ...(part ? { part } : {}) }));
}

export async function hadithFound(query: string, limit?: number): Promise<{ hadith: ReportHit[]; babs: BabHit[]; forty: FortyEntry[] }> {
  const [texts, babs] = await Promise.all([textsFound(query, [...SAHIH_SLUGS, FORTY], limit), isTypedNumber(query) ? [] : babsFound(query, limit)]);
  return {
    hadith: texts.flatMap(({ kind, n, part }) => (isSahihSlug(kind) ? [{ book: kind, n, ...(part ? { part } : {}) }] : [])),
    babs,
    forty: fortyEntries(texts.filter(({ kind }) => kind === FORTY)),
  };
}
