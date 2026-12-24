import type { BookEntry, PageBreak } from '../bookReader';
import type { GharibData, MufradatData } from './gharib';

// see docs/plans/book-reader.md
export type AddedEntry = [before: number, surah: number, ayah: number, head: string, text: string];
export type MeaningBook = { added: AddedEntry[]; breaks: PageBreak[] };
export type MeaningBooks = { gharib: MeaningBook; mufradat: MeaningBook };

function withAdded(held: BookEntry[], added: AddedEntry[]): BookEntry[] {
  const entries: BookEntry[] = [];
  let next = 0;
  for (let at = 0; at <= held.length; at++) {
    for (; added[next]?.[0] === at; next++) {
      const [, surah, ayah, head, text] = added[next];
      entries.push({ surah, from: ayah, to: ayah, text, ...(head && { head }) });
    }
    if (at < held.length) entries.push(held[at]);
  }
  return entries;
}

export const gharibBookEntries = (data: Pick<GharibData, 'entries'>, added: AddedEntry[]) =>
  withAdded(data.entries.map(([surah, , , text, places]) => ({ surah, from: places[0][0], to: places[0][0], text })), added);

export const mufradatBookEntries = (data: Pick<MufradatData, 'entries'>, added: AddedEntry[]) =>
  withAdded(data.entries.map(([head, , , , text]) => ({ surah: 0, from: 0, to: 0, text: `${head}\n${text}`, head })), added);
