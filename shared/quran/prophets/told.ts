import { passage, type Passage } from '../../bookText';
import type { QuizSource } from '../../quiz/sources';
import { num } from '../arabicNumber';
import data from '../../data/quran/prophetStories';
import { findProphet, type Prophet } from './index';

// see docs/plans/prophet-stories.md
export type AyatSpan = [surah: number, from: number, to: number, words?: [from: number, until: number]];
export type StoryWords = [vol: number, page: number, text: string, bukhari?: number];
export type ToldScene = { ayat: AyatSpan; title: [from: number, until: number]; explain: StoryWords[]; others: AyatSpan[]; beside?: true; drawn?: true };
export type ToldStory = { scenes: ToldScene[]; places: AyatSpan[]; hadith: number[]; headings?: ToldHeading[] };
export type ToldHeading = { words: StoryWords; from: number };
export type ToldData = Record<string, ToldStory>;

export const BIDAYA = { book: 'البداية والنهاية', author: 'ابن كثير', edition: 'تحقيق عبد الله بن عبد المحسن التركي، دار هجر، الطبعة الأولى ١٤١٧هـ' };

export const toldStory = (slug: string | undefined): ToldStory | undefined => (slug && Object.hasOwn(data, slug) ? data[slug] : undefined);
export const toldSlugs = (): string[] => Object.keys(data);

export function toldPage(slug: string | undefined): { prophet: Prophet; story: ToldStory } | undefined {
  const named = findProphet(slug ?? '');
  const prophet = named?.toldWith ? findProphet(named.toldWith) : named;
  const story = toldStory(prophet?.slug);
  return prophet && story ? { prophet, story } : undefined;
}

export function chapterAt({ scenes, headings = [] }: ToldStory, at: number): { from: number; to: number } {
  const starts = headings.map(({ from }) => from);
  return { from: starts.findLast(from => from <= at) ?? 0, to: starts.find(from => from > at) ?? scenes.length };
}

export const toldInHadith = (n: number): string[] => toldSlugs().filter(slug => data[slug].hadith.includes(n));

export const inSpan = (surah: number, ayah: number, [own, from, to]: AyatSpan) => own === surah && from <= ayah && ayah <= to;

export function toldOfAyah(key: string): { slug: string; at: number; scene: ToldScene }[] {
  const [surah, ayah] = key.split(':').map(Number);
  return toldSlugs().flatMap(slug => data[slug].scenes.map((scene, at) => ({ slug, at, scene }))
    .filter(({ scene: { ayat, explain, drawn } }) => (drawn || explain.length) && inSpan(surah, ayah, ayat)));
}

export const spanKeys = ([surah, from, to]: AyatSpan): string[] => Array.from({ length: to - from + 1 }, (_, i) => `${surah}:${from + i}`);

export const sceneName = ({ ayat: [surah, from, , words] }: ToldScene) => `${surah}:${from}${words?.[0] ? `-${words[0]}` : ''}`;

export type SurahPart = { surah: number; places: AyatSpan[]; ayat: number; told: { at: number; ayat: AyatSpan }[] };

const meet = (a: AyatSpan, b: AyatSpan) => a[0] === b[0] && a[1] <= b[2] && b[1] <= a[2];

const spansOf = ({ ayat, title, others }: ToldScene): { whole: AyatSpan; shown: AyatSpan }[] =>
  [{ whole: ayat, shown: [ayat[0], ayat[1], ayat[1], title] }, ...others.map(other => ({ whole: other, shown: other }))];

export function storyBySurah({ scenes, places }: ToldStory): SurahPart[] {
  return [...new Set(places.map(([surah]) => surah))].sort((a, b) => a - b).map(surah => {
    const own = places.filter(place => place[0] === surah);
    const told = scenes.flatMap((scene, at) => spansOf(scene).filter(({ whole }) => own.some(place => meet(whole, place))).map(({ shown }) => ({ at, ayat: shown })));
    return { surah, places: own, ayat: new Set(own.flatMap(spanKeys)).size, told: told.sort((a, b) => a.ayat[1] - b.ayat[1]) };
  });
}

export function spanWords(ayat: AyatSpan, wordsOf: (key: string) => readonly string[]) {
  const [from, until] = ayat[3] ?? [0, Infinity];
  let before = 0;
  return spanKeys(ayat).map(key => {
    const all = wordsOf(key);
    const [start, end] = [from, until].map(at => Math.max(0, Math.min(all.length, at - before)));
    before += all.length;
    return { key, from: start, whole: end === all.length, words: all.slice(start, end) };
  });
}

export const storyPassage = ([, page, text, bukhari]: StoryWords): Passage => (bukhari ? passage('bukhari', bukhari, text, true) : passage('bidaya', page, text, true));

export const isHadith = (words: StoryWords): boolean => words[3] !== undefined;

export const storySource = ([vol, page, , bukhari]: StoryWords): QuizSource =>
  (bukhari ? { book: 'صحيح البخاري', at: num(bukhari) } : { ...BIDAYA, at: `${num(vol)}/${num(page)}` });
