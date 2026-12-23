import corpus from '../quran/quranText/corpus';
import type { BranchAyah } from '../quran/branches';
import { filteredAyat } from '../quran/mutashabih/browse';
import { ASKED, TOLD_TOGETHER, prophetPool, storeProphets, type ProphetAyah } from './prophetPool';
export type { ProphetAyah, StoredProphetAyah } from './prophetPool';
import { prophetName } from '../quran/prophets';
import { shuffle, type Random } from './random';
import type { ChoiceKind, ChoiceQuestion, ChoiceScope } from './choiceKinds';
import { MUSHAF_BOOK } from './sources';
import { ayahPlaces } from '../quran/ayahPlaces';
import { num } from '../quran/arabicNumber';
import { SURAH_NAMES } from '../quran/surahNames';
import { pool } from './poolReader';

export const PROPHET_STORY = 'PROPHET_STORY';
export const PROPHET_STORY_NAME = 'في قصة مَن هذه الآيات؟';
const CHOICES = 4;
let ayat: Map<string, BranchAyah> | undefined;
const ayatByKey = () => (ayat ??= new Map((corpus.ayat as BranchAyah[]).map(ayah => [ayah.key, ayah])));
const wordsOf = (key: string) => ayatByKey().get(key)?.words ?? [];
let built: ProphetAyah[] | undefined;
export const prophetAyat = () => (built ??= prophetPool(ayatByKey()));
export const storedProphetAyat = () => storeProphets(prophetAyat());

function question(item: ProphetAyah, random: Random): ChoiceQuestion {
  const others = shuffle(ASKED.filter(prophet => prophet.slug !== item.slug && prophet.slug !== TOLD_TOGETHER[item.slug] && !item.nearby.includes(prophet.slug)), random).slice(0, CHOICES - 1);
  const choices = shuffle([ASKED.find(prophet => prophet.slug === item.slug)!, ...others], random);
  const quran = item.keys.flatMap((key, at) => [...(at ? [num(Number(item.keys[at - 1].split(':')[1]))] : []), ...wordsOf(key)]);
  return {
    key: `${PROPHET_STORY}:${item.keys[0]}`,
    family: PROPHET_STORY,
    promptArabic: PROPHET_STORY_NAME,
    quran,
    number: Number(item.keys.at(-1)!.split(':')[1]),
    choices: choices.map(prophet => ({ value: prophet.slug, labelArabic: prophetName(prophet) })),
    correctAnswer: item.slug,
    ayahKey: item.keys[0],
    look: { view: 'ayat', keys: item.passage, mark: item.named ?? item.keys[0] },
    sources: [{ book: MUSHAF_BOOK, at: ayahPlaces(item.keys, SURAH_NAMES) }],
    evidence: { claimKeys: [] },
  };
}

let asked: ProphetAyah[] | undefined;
const askedAyat = () => (asked ??= pool('prophetStory').map(({ passage: [from, to], ...item }) => {
  const surah = item.keys[0].split(':')[0];
  return { ...item, passage: Array.from({ length: to - from + 1 }, (_, k) => `${surah}:${from + k}`) };
}));

const candidates = (scope: ChoiceScope) => {
  const inScope = filteredAyat(ayatByKey(), scope.filters, scope.range);
  return askedAyat().filter(item => item.keys.every(key => inScope.has(key)));
};

function evenly(items: ProphetAyah[], random: Random, limit: number) {
  const bySlug = new Map<string, ProphetAyah[]>();
  for (const item of shuffle(items, random)) bySlug.set(item.slug, [...(bySlug.get(item.slug) ?? []), item]);
  const picked: ProphetAyah[] = [];
  while (picked.length < limit && bySlug.size) {
    for (const slug of shuffle([...bySlug.keys()], random)) {
      if (picked.length >= limit) break;
      const runs = bySlug.get(slug)!;
      picked.push(runs.pop()!);
      if (!runs.length) bySlug.delete(slug);
    }
  }
  return picked;
}

export const prophetStoryQuiz: ChoiceKind = {
  id: PROPHET_STORY,
  name: PROPHET_STORY_NAME,
  party: true,
  questions: (scope, _difficulty, random, limit = Infinity) => evenly(candidates(scope), random, limit).map(item => question(item, random)),
  count: scope => candidates(scope).length,
};
