import { once } from '../once';
// see docs/plans/alfaz-al-quran.md
import { gharibData } from '../quran/gharibData';
import corpus from '../quran/quranText/corpus';
import type { BranchAyah } from '../quran/branches';
import { filteredAyat } from '../quran/mutashabih/browse';
import { shuffle, type Random } from './random';
import type { ChoiceKind, ChoiceScope } from './choiceKinds';
import { pool } from './poolReader';

import { MEANING, MEANING_NAME, meaningQuestion, meaningPool, placeOf } from './meaningPool';
export { MEANING, MEANING_NAME } from './meaningPool';

let ayat: Map<string, BranchAyah> | undefined;
const ayatByKey = () => (ayat ??= new Map((corpus.ayat as BranchAyah[]).map(ayah => [ayah.key, ayah])));

function candidates(scope: ChoiceScope, random: Random) {
  const inScope = filteredAyat(ayatByKey(), scope.filters, scope.range);
  const gharib = gharibData();
  return shuffle(gharib.questions.filter(question => question.every(at => inScope.has(placeOf(gharib.entries[at], ayatByKey()).key))), random);
}

export const meaningAsks = () => meaningPool(gharibData(), ayatByKey());
const askedKeys = once(() => new Set(pool('meaning')));

export const meaningQuiz: ChoiceKind = {
  id: MEANING,
  name: MEANING_NAME,
  party: true,
  questions: (scope, _difficulty, random, limit = Infinity) =>
    candidates(scope, random).filter(row => askedKeys().has(row[0])).slice(0, limit).map(([asked, ...others]) => meaningQuestion(gharibData(), ayatByKey(), asked, others, random)),
  count: scope => candidates(scope, Math.random).filter(row => askedKeys().has(row[0])).length,
};
