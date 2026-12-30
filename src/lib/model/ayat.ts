import type { Assertion, UnitFile } from './types';
import surahs from '@shared/data/quran/surahs.json';

/** The ayat of `5:3` or `2:285-286`, each as surah:ayah. Undefined when the mushaf has no such ayat. */
export function ayatIn(range: string) {
  const [, surah, first, last = first] = /^([1-9]\d*):([1-9]\d*)(?:-([1-9]\d*))?$/.exec(range) ?? [];
  const [from, to] = [Number(first), Number(last)];
  const count = surahs[Number(surah) - 1]?.numberOfAyat ?? 0;
  if (!surah || to > count || (range.includes('-') ? to <= from : to < from)) return undefined;
  return Array.from({ length: to - from + 1 }, (_, i) => `${surah}:${from + i}`);
}

export function verseIdentification(file: UnitFile, subject: string) {
  const active = file.identifications.filter(i => i.mention === subject && i.status !== 'REJECTED');
  return active.length === 1 && active[0].ayat ? active[0] : undefined;
}

export function linkedAyat(file: UnitFile, assertion: Assertion) {
  const { predicate, subject, value } = assertion;
  if (predicate === 'ABOUT_AYAH' && 'classified' in value) return [value.classified];
  if (predicate !== 'REVEALED_ABOUT') return [];
  const range = verseIdentification(file, subject)?.ayat;
  return range ? ayatIn(range) ?? [range] : [];
}
