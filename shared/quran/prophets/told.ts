import { passage, type Passage } from '../../bookText';
import type { QuizSource } from '../../quiz/sources';
import { num } from '../arabicNumber';
import data from '../../data/quran/prophetStories';

// see docs/plans/prophet-stories.md
export type AyatSpan = [surah: number, from: number, to: number, words?: [from: number, until: number]];
export type StoryWords = [vol: number, page: number, text: string, bukhari?: number];
export type ToldScene = { ayat: AyatSpan; title: [from: number, until: number]; explain: StoryWords[]; others: AyatSpan[]; drawn?: true };
export type ToldStory = { scenes: ToldScene[]; places: AyatSpan[]; hadith: number[] };
export type ToldData = Record<string, ToldStory>;

export const BIDAYA = { book: 'البداية والنهاية', author: 'ابن كثير', edition: 'تحقيق عبد الله بن عبد المحسن التركي، دار هجر، الطبعة الأولى ١٤١٧هـ' };

export const toldStory = (slug: string | undefined): ToldStory | undefined => (slug && Object.hasOwn(data, slug) ? data[slug] : undefined);
export const toldSlugs = (): string[] => Object.keys(data);

export const toldInHadith = (n: number): string[] => toldSlugs().filter(slug => data[slug].hadith.includes(n));

export const spanKeys = ([surah, from, to]: AyatSpan): string[] => Array.from({ length: to - from + 1 }, (_, i) => `${surah}:${from + i}`);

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
