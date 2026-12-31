import { once } from '../once';
import corpus from '../quran/quranText/corpus';
import type { BranchAyah } from '../quran/branches';
import { filteredAyat } from '../quran/mutashabih/browse';
import { byDifficulty, HARD_FROM, type Difficulty } from './difficulty';
import { seededRandom } from './feedQuiz';
import { placeOf, shuffle, type Random } from './random';
import type { ChoiceKind, ChoiceQuestion, ChoiceScope } from './choiceKinds';
import { mushafSource } from './sources';
import { SURAH_NAMES } from '../quran/surahNames';
import { SURAHS } from '../quran/words';
import { pool } from './poolReader';
import type { Alike } from './surahPool';

export const WHICH_SURAH = 'SURAH';
const CHOICES = 4;
const NEAR = 4;
const FAR = 10;

const names = SURAH_NAMES;
const surahOf = (key: string) => Number(key.split(':')[0]);

let ayatMap: Map<string, BranchAyah> | undefined;
const ayatOf = () => (ayatMap ??= new Map((corpus.ayat as BranchAyah[]).map(ayah => [ayah.key, ayah])));
const alikeOf = (key: string): Alike[] => (pool('whichSurah').alike[key] ?? []).map(([other, share]) => ({ key: other, share }));
const askedKeys = once(() => new Set(pool('whichSurah').asked));

const levelOf = (key: string): Difficulty => {
  const nearest = pool('whichSurah').alike[key]?.[0];
  return !nearest ? 'easy' : nearest[1] >= HARD_FROM ? 'hard' : 'medium';
};

function wrongSurahs(surah: number, alike: Alike[], difficulty: Difficulty, random: Random, allowed: Set<number>, held: number[]): number[] {
  const picked: number[] = [];
  const free = (n: number) => n !== surah && !held.includes(n) && !picked.includes(n) && allowed.has(n);
  const take = (candidates: number[]) => { for (const n of candidates) if (picked.length < CHOICES - 1 && free(n)) picked.push(n); };
  const every = [...allowed].sort((a, b) => a - b);
  if (difficulty === 'easy') take(shuffle(every.filter(n => Math.abs(n - surah) > FAR), random));
  else {
    take([...new Set(alike.map(item => surahOf(item.key)))]);
    if (!picked.length) {
      const rows = Array.from({ length: CHOICES }, (_, back) => Math.min(Math.max(surah - back, 1), SURAHS + 1 - CHOICES))
        .map(start => Array.from({ length: CHOICES }, (_, i) => start + i)).filter(row => !row.some(n => held.includes(n)));
      take(rows[Math.floor(random() * rows.length)] ?? []);
    }
    const anchors = [surah, ...picked];
    const around = (anchor: number, steps: number[]) => shuffle(steps.flatMap(step => [anchor - step, anchor + step]), random).find(free);
    if (anchors.length === 2) for (const anchor of shuffle(anchors, random)) take([around(anchor, [1, 2]) ?? 0]);
    if (anchors.length === 3) {
      const alone = (n: number) => anchors.every(anchor => Math.abs(anchor - n) > 2);
      take(shuffle(anchors, random).flatMap(anchor => shuffle([anchor - 4, anchor - 3, anchor + 3, anchor + 4], random)).filter(alone));
    }
    take(shuffle(every.filter(n => Math.abs(n - surah) <= NEAR), random));
  }
  take(shuffle(every, random));
  if (picked.length < CHOICES - 1) {
    const outside = Array.from({ length: SURAHS }, (_, i) => i + 1).filter(n => !allowed.has(n) && !held.includes(n))
      .map(n => ({ n, gap: Math.min(...every.map(a => Math.abs(a - n))) }));
    for (const { n } of shuffle(outside, random).sort((a, b) => a.gap - b.gap)) if (picked.length < CHOICES - 1) picked.push(n);
  }
  return picked;
}

function question(ayah: BranchAyah, alike: Alike[], difficulty: Difficulty, random: Random, allowed: Set<number>): ChoiceQuestion {
  const surah = surahOf(ayah.key);
  const wrong = wrongSurahs(surah, alike, difficulty, seededRandom(placeOf(ayah.key)), allowed, pool('whichSurah').held[ayah.key] ?? []);
  const closest = Object.fromEntries(wrong.flatMap(n => {
    const found = alike.find(item => surahOf(item.key) === n);
    return found ? [[String(n), { key: found.key, words: ayatOf().get(found.key)!.words }]] : [];
  }));
  return {
    key: `${WHICH_SURAH}:${ayah.key}`,
    family: WHICH_SURAH,
    promptArabic: 'في أي سورة هذه الآية؟',
    quran: ayah.words,
    number: Number(ayah.key.split(':')[1]),
    choices: shuffle([surah, ...wrong], random).map(n => ({ value: String(n), labelArabic: names[n] })),
    correctAnswer: String(surah),
    ayahKey: ayah.key,
    page: { title: 'hidden' },
    ...(Object.keys(closest).length && { alike: closest }),
    look: { view: 'page', page: ayah.page, mark: ayah.key },
    sources: [mushafSource(ayah.key, ayah.page)],
    evidence: { claimKeys: [] },
  };
}

function inScope(scope: ChoiceScope) {
  const id = JSON.stringify(scope);
  let found = scopes.get(id);
  if (!found) {
    if (scopes.size > 4) scopes.delete(scopes.keys().next().value!);
    scopes.set(id, found = scopedAyat(scope));
  }
  return found;
}
const scopes = new Map<string, ReturnType<typeof scopedAyat>>();

function scopedAyat(scope: ChoiceScope) {
  const scoped = [...filteredAyat(ayatOf(), scope.filters, scope.range).values()];
  const allowed = new Set(scoped.map(ayah => surahOf(ayah.key)));
  return { allowed, asked: allowed.size < 2 ? [] : scoped.filter(ayah => askedKeys().has(ayah.key)) };
}

function candidates(asked: BranchAyah[], difficulty: Difficulty, random: Random) {
  return byDifficulty(shuffle(asked, random), difficulty, ayah => levelOf(ayah.key));
}

export const whichSurah: ChoiceKind = {
  id: WHICH_SURAH,
  name: 'في أي سورة؟',
  party: true,
  questions: (scope, difficulty, random, limit = Infinity) => {
    const { allowed, asked } = inScope(scope);
    return candidates(asked, difficulty, random).slice(0, limit).map(ayah => question(ayah, alikeOf(ayah.key), difficulty, random, allowed));
  },
  count: scope => inScope(scope).asked.length,
};
