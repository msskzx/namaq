import { sahihVolume } from '../knowledge/domains/hadith';
import { findHadith } from '@shared/sahih';

export type SahihBook = 'bukhari' | 'muslim';
/** The catalog's source slug for each book. */
export const SAHIH_SOURCE: Record<SahihBook, string> = { bukhari: 'sahih-al-bukhari', muslim: 'sahih-muslim' };

export const ANCHORED: Record<SahihBook, string> = { bukhari: 'dea2d807ea9b2298', muslim: '31f4e3aed02c8b8b' };

export const sahihBook = (name: SahihBook) => sahihVolume(name).data;

export function hadithText(name: SahihBook, n: number): string {
  const found = findHadith(sahihBook(name), n);
  if (!found) throw new Error(`no hadith ${name} ${n} in the selected edition`);
  return found.hadith.routes.map(route => route.text).join(' ');
}

/** The words of a Sahih hadith from character `from` up to `to`, as a story quotes them («بَيْنَا النَّبِيُّ ﷺ سَاجِدٌ…»). */
export function sahih(name: SahihBook, n: number, from: number, to: number): string {
  const text = hadithText(name, n);
  if (!(Number.isInteger(from) && Number.isInteger(to) && 0 <= from && from < to && to <= text.length)) throw new Error(`${name} ${n}: ${from}-${to} is outside its ${text.length} characters`);
  return text.slice(from, to);
}
