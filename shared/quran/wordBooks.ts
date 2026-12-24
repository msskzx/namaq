import type { BookEntry, PageBreak } from '../bookReader';
import { gharibData, gharibMarks } from './quranData';
import mufradat from '../data/quran/mufradat';
import meaningBooks from '../data/quran/meaningBooks.json';
import { gharibBookEntries, mufradatBookEntries, type MeaningBooks } from './meaningBooks';
import { gharibAt, gharibOfPlaces, gharibPassage, mufradatAt, mufradatOfPlaces, wordsOf, type GharibPlaced, type MufradatEntry } from './gharib';
import { meaningBranches } from './wordFace';

type Places = { key: string; words: number[] }[];

export function gharibPlace(at: number) {
  const entry = gharibData().entries[at];
  if (!entry) return undefined;
  const [surah, page, id, , places] = entry;
  return { surah, page, id, ayah: places[0][0], from: places[0][1], to: places[0][2], lit: (ayah: number) => wordsOf(entry, ayah) };
}
const around = meaningBooks as unknown as MeaningBooks;
export const wordBook = (id: 'gharib' | 'mufradat'): { entries: BookEntry[]; breaks: PageBreak[] } => ({
  entries: id === 'gharib' ? gharibBookEntries(gharibData(), around.gharib.added) : mufradatBookEntries(mufradat, around.mufradat.added),
  breaks: around[id].breaks,
});
export const gharibWordsAt = (at: number) => gharibPassage(gharibData(), at);
export const gharibOfAyah = (key: string) => gharibAt(gharibData(), key);
export const mufradatOfAyah = (key: string) => mufradatAt(mufradat, key);
export const gharibAtPlaces = (places: Places) => gharibOfPlaces(gharibData(), gharibMarks(), places);
export const mufradatAtPlaces = (places: Places) => mufradatOfPlaces(mufradat, places);
export const gharibBranches = (entries: GharibPlaced[]) => meaningBranches(gharibData(), entries);
export const mufradatArticle = (at: number) => (mufradat.entries[at] ? Object.assign([...mufradat.entries[at]] as MufradatEntry, { at }) : undefined);
