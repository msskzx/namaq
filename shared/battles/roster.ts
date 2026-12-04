import { normalizeWord } from '../quran/normalize';

const KUNYA = /^(ابو|ابي|ام) /;

export const rosterKey = (ism: string) => normalizeWord(ism.trim()).replace(KUNYA, '').replace(/^ال/, '');

const collator = new Intl.Collator('ar');

// see docs/release-plan.md
export function bukhariOrder<T extends { slug: string; name: string }>(people: readonly T[], ismOf: (slug: string) => string | undefined, first: string): T[] {
  const key = (person: T) => rosterKey(ismOf(person.slug) ?? person.name);
  return [...people].sort((a, b) => Number(b.slug === first) - Number(a.slug === first) || collator.compare(key(a), key(b)) || collator.compare(a.name, b.name));
}
