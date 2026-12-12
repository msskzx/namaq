import gharib from '../data/quran/gharib';
import mufradat from '../data/quran/mufradat';
import gharibWords from '../data/quran/gharibWords.json';
import { gharibAt, gharibOfPlaces, gharibPassage, mufradatAt, mufradatOfPlaces, wordsOf, type GharibPlaced, type GharibWordsData, type MufradatEntry } from './gharib';
import { meaningBranches } from './wordFace';

type Places = { key: string; words: number[] }[];

export function gharibPlace(at: number) {
  const entry = gharib.entries[at];
  if (!entry) return undefined;
  const [surah, page, id, , places] = entry;
  return { surah, page, id, ayah: places[0][0], from: places[0][1], to: places[0][2], lit: (ayah: number) => wordsOf(entry, ayah) };
}
export const gharibWordsAt = (at: number) => gharibPassage(gharib, at);
export const gharibOfAyah = (key: string) => gharibAt(gharib, key);
export const mufradatOfAyah = (key: string) => mufradatAt(mufradat, key);
export const gharibAtPlaces = (places: Places) => gharibOfPlaces(gharib, gharibWords as unknown as GharibWordsData, places);
export const mufradatAtPlaces = (places: Places) => mufradatOfPlaces(mufradat, places);
export const gharibBranches = (entries: GharibPlaced[]) => meaningBranches(gharib, entries);
export const mufradatArticle = (at: number) => (mufradat.entries[at] ? Object.assign([...mufradat.entries[at]] as MufradatEntry, { at }) : undefined);
