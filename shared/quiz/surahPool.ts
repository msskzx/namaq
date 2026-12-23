import type { BranchAyah } from '../quran/branches';
import { normalizeWord } from '../quran/normalize';
import { SURAH_NAMES } from '../quran/surahNames';
import {wordShare} from './difficulty';
import type {TreeGroup} from '../quran/phraseTrees';
const MIN_WORDS = 3;
const names=SURAH_NAMES;
const surahOf = (key:string)=>Number(key.split(':')[0]);
export type Alike = { key: string; share: number };
export type WhichSurahPool = { asked: string[]; alike: Record<string, [key: string, share: number][]> };

export function surahPool(all:BranchAyah[],trees:TreeGroup[]): WhichSurahPool {
  const ayat = new Map(all.map(ayah => [ayah.key, ayah]));
  const text = (ayah: BranchAyah) => ayah.words.map(normalizeWord).join(' ');
  const surahsOf = new Map<string, Set<number>>();
  for (const ayah of all) {
    const words = text(ayah);
    if (!surahsOf.has(words)) surahsOf.set(words, new Set());
    surahsOf.get(words)!.add(surahOf(ayah.key));
  }
  const answerable = (ayah: BranchAyah) => ayah.words.length >= MIN_WORDS && surahsOf.get(text(ayah))!.size === 1;
  const alike = new Map<string, Alike[]>();
  const add = (a: string, b: string, share: number) => {
    const list = alike.get(a) ?? [];
    if (!list.some(item => item.key === b)) list.push({ key: b, share });
    alike.set(a, list);
  };
  for (const tree of trees) {
    const keys = [...new Set(tree.occurrences.map(occurrence => occurrence.key))].filter(key => ayat.has(key));
    for (let i = 0; i < keys.length; i++) for (let j = i + 1; j < keys.length; j++) {
      if (surahOf(keys[i]) === surahOf(keys[j])) continue;
      const share = wordShare(ayat.get(keys[i])!.words, ayat.get(keys[j])!.words);
      add(keys[i], keys[j], share);
      add(keys[j], keys[i], share);
    }
  }
  return {
    asked: all.filter(ayah => answerable(ayah) && !namesItsSurah(ayah)).map(ayah => ayah.key),
    alike: Object.fromEntries([...alike].map(([key, list]) => [key, [...list].sort((a, b) => b.share - a.share).map(item => [item.key, item.share] as [string, number])])),
  };
}

const nameWord = (word: string) => normalizeWord(word).replace(/[^ء-ي]/g, '').replace(/^[وفبلك](?=ال)/, '').replace(/^ال/, '');
let surahWords: Map<number, string[]> | undefined;
export function namesItsSurah(ayah: BranchAyah) {
  surahWords ??= new Map(Object.entries(names).map(([n, name]) => [Number(n), String(name).split(/\s+/).map(nameWord).filter(Boolean)]));
  const own = surahWords.get(surahOf(ayah.key)) ?? [];
  const words = new Set(ayah.words.map(nameWord).flatMap(word => [word, word.replace(/ا$/, '')]));
  return own.length > 0 && own.every(word => words.has(word));
}
