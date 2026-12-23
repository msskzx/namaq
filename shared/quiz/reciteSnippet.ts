import { openingLengths, MIN_LEFT } from './openingLengths';
import corpus from '../quran/quranText/corpus';
import type { BranchAyah } from '../quran/branches';
import { filteredAyat } from '../quran/mutashabih/browse';
import type { Difficulty } from './difficulty';
import { shuffle } from './random';
import { FORGOT, RECITE_SNIPPET, RECITED, type ChoiceKind, type ChoiceQuestion, type ChoiceScope } from './choiceKinds';
import { mushafSource } from './sources';
import { pool } from './poolReader';

const EXTRA: Record<Difficulty, number> = { easy: 2, medium: 1, hard: 0 };


export function reciteOpenings(): number[] {
  const all = corpus.ayat as BranchAyah[];
  return openingLengths(all);
}

type Index = { ayat: Map<string, BranchAyah>; opening: Map<string, number> };
let built: Index | undefined;

function index(): Index {
  const all = corpus.ayat as BranchAyah[];
  return (built ??= { ayat: new Map(all.map(ayah => [ayah.key, ayah])), opening: new Map(pool('recite').flatMap((n, at) => n ? [[all[at].key, n]] : [])) });
}

const inScope = (scope: ChoiceScope) => {
  const { ayat, opening } = index();
  return [...filteredAyat(ayat, scope.filters, scope.range).values()].filter(ayah => opening.has(ayah.key));
};

function question(ayah: BranchAyah, difficulty: Difficulty): ChoiceQuestion {
  const shown = Math.min(index().opening.get(ayah.key)! + EXTRA[difficulty], ayah.words.length - MIN_LEFT);
  return {
    key: `${RECITE_SNIPPET}:${ayah.key}`,
    family: RECITE_SNIPPET,
    promptArabic: 'اكتب بقية الآية في مكانها، أو سمّعها ثم أظهرها.',
    quran: ayah.words.slice(0, shown),
    reveal: ayah.words.slice(shown),
    choices: [{ value: RECITED, labelArabic: 'حفظتها' }, { value: FORGOT, labelArabic: 'نسيتها' }],
    correctAnswer: RECITED,
    ayahKey: ayah.key,
    page: { shows: shown, recite: true },
    look: { view: 'page', page: ayah.page, mark: ayah.key },
    sources: [mushafSource(ayah.key, ayah.page)],
    evidence: { claimKeys: [] },
  };
}

export const reciteSnippet: ChoiceKind = {
  id: RECITE_SNIPPET,
  name: 'سمّع بقية الآية',
  party: true,
  questions: (scope, difficulty, random, limit = Infinity) => shuffle(inScope(scope), random).slice(0, limit).map(ayah => question(ayah, difficulty)),
  count: scope => inScope(scope).length,
};
