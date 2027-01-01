// see docs/reviewed-quiz-questions.md
import held from '../data/quiz/held.json';
import corpus from '../quran/quranText/corpus';
import type { BranchAyah } from '../quran/branches';
import { filteredAyat } from '../quran/mutashabih/browse';
import { once } from '../once';
import type { ChoiceKind, ChoiceScope } from './choiceKinds';

export const HELD: Record<string, Record<string, string>> = held;
export const isHeld = (kind: string, key: string) => key in (HELD[kind] ?? {});

const ayat = once(() => new Map((corpus.ayat as BranchAyah[]).map(ayah => [ayah.key, ayah])));
const ayahOf = (key: string) => key.match(/^[A-Z_]+:(\d+:\d+)(?=:|$)/)?.[1];

function heldIn(scope: ChoiceScope, keys: Iterable<string>) {
  const chosen = once(() => filteredAyat(ayat(), scope.filters, scope.range));
  return [...keys].filter(key => { const ayah = ayahOf(key); return !ayah || chosen().has(ayah); }).length;
}

export function withoutHeld(kind: ChoiceKind): ChoiceKind {
  const keys = new Set(Object.keys(HELD[kind.id] ?? {}));
  if (!keys.size) return kind;
  return {
    ...kind,
    questions: (scope, difficulty, random, limit = Infinity) => kind.questions(scope, difficulty, random, limit + keys.size).filter(question => !keys.has(question.key)).slice(0, limit),
    count: scope => kind.count(scope) - heldIn(scope, keys),
  };
}
