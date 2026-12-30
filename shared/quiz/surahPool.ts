import type { BranchAyah } from '../quran/branches';
import { normalizeWord } from '../quran/normalize';
import { SURAH_NAMES } from '../quran/surahNames';
import {wordShare} from './difficulty';
import type {TreeGroup} from '../quran/phraseTrees';
const MIN_WORDS = 3;
const names=SURAH_NAMES;
const surahOf = (key:string)=>Number(key.split(':')[0]);
export type Alike = { key: string; share: number };
export type WhichSurahPool = { asked: string[]; held: Record<string, number[]>; alike: Record<string, [key: string, share: number][]> };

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
  const asked = all.filter(ayah => answerable(ayah) && !namesItsSurah(ayah));
  return {
    asked: asked.map(ayah => ayah.key),
    held: heldElsewhere(asked, all),
    alike: Object.fromEntries([...alike].map(([key, list]) => [key, [...list].sort((a, b) => b.share - a.share).map(item => [item.key, item.share] as [string, number])])),
  };
}

function heldElsewhere(asked: BranchAyah[], all: BranchAyah[]): Record<string, number[]> {
  const words = new Map(all.map(ayah => [ayah.key, ayah.words.map(normalizeWord)]));
  const opening = (from: string[], at: number) => from.slice(at, at + MIN_WORDS).join(' ');
  const places = new Map<string, { key: string; at: number }[]>();
  for (const [key, own] of words) for (let at = 0; at + MIN_WORDS <= own.length; at++) {
    const run = opening(own, at);
    places.set(run, [...places.get(run) ?? [], { key, at }]);
  }
  return Object.fromEntries(asked.flatMap(({ key }) => {
    const own = words.get(key)!;
    const surahs = places.get(opening(own, 0))!.filter(place => surahOf(place.key) !== surahOf(key)
      && own.every((word, i) => words.get(place.key)![place.at + i] === word)).map(place => surahOf(place.key));
    return surahs.length ? [[key, [...new Set(surahs)]]] : [];
  }));
}

const nameWord = (word: string) => normalizeWord(word).replace(/[^ء-ي]/g, '').replace(/^[وفبلك](?=ال)/, '').replace(/^ال/, '');
let surahWords: Map<number, string[]> | undefined;
function namesItsSurah(ayah: BranchAyah) {
  surahWords ??= new Map(Object.entries(names).map(([n, name]) => [Number(n), String(name).split(/\s+/).map(nameWord).filter(Boolean)]));
  const own = surahWords.get(surahOf(ayah.key)) ?? [];
  const words = new Set(ayah.words.map(nameWord).flatMap(word => [word, word.replace(/ا$/, '')]));
  return own.length > 0 && own.every(word => words.has(word));
}
