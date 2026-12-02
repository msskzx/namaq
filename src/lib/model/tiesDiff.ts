// see docs/person-ties.md
import type { ProfileEntry } from './profile';

export type TieFamily = 'parent' | 'spouse' | 'sibling' | 'cousin' | 'companion';

export interface CatalogTieSource {
  slug: string;
  relations: readonly { type: string; to: string; claims: string | readonly string[] }[];
}

export interface TieLine {
  family: TieFamily | 'no-model-predicate';
  pair: string;
  type?: string;
  status: 'same' | 'model-only' | 'catalog-only';
  claims?: readonly string[];
  legacy?: boolean;
}

const CATALOG_FAMILY: Record<string, { family: TieFamily; ordered?: 'from-child' | 'from-parent' | 'from-companion' }> = {
  SON: { family: 'parent', ordered: 'from-child' },
  DAUGHTER: { family: 'parent', ordered: 'from-child' },
  FATHER: { family: 'parent', ordered: 'from-parent' },
  MOTHER: { family: 'parent', ordered: 'from-parent' },
  HUSBAND: { family: 'spouse' },
  WIFE: { family: 'spouse' },
  BROTHER: { family: 'sibling' },
  SISTER: { family: 'sibling' },
  HALF_BROTHER: { family: 'sibling' },
  HALF_SISTER: { family: 'sibling' },
  PATERNAL_COUSIN: { family: 'cousin' },
  MATERNAL_COUSIN: { family: 'cousin' },
  COMPANION_OF: { family: 'companion', ordered: 'from-companion' },
};

const MODEL_FAMILY: Partial<Record<ProfileEntry['predicate'], TieFamily>> = {
  CHILD_OF: 'parent',
  MARRIED: 'spouse',
  SIBLING_OF: 'sibling',
  PATERNAL_COUSIN: 'cousin',
  COMPANION_OF: 'companion',
};

const unordered = (a: string, b: string) => [a, b].sort().join('~');
export function tiesDiff(profiles: ReadonlyMap<string, readonly ProfileEntry[]>, people: readonly CatalogTieSource[]): TieLine[] {
  const model = new Set<string>();
  for (const [subject, entries] of profiles)
    for (const entry of entries) {
      const family = MODEL_FAMILY[entry.predicate];
      if (!family || !entry.object) continue;
      const pair = family === 'parent' || family === 'companion' ? `${subject}>${entry.object}` : unordered(subject, entry.object);
      model.add(`${family} ${pair}`);
    }
  const catalog = new Map<string, TieLine>();
  const lines: TieLine[] = [];
  for (const person of people)
    for (const relation of person.relations) {
      const claims = typeof relation.claims === 'string' ? [] : relation.claims.filter((key) => key !== 'legacy-unreviewed');
      const legacy = claims.length === 0;
      const kind = CATALOG_FAMILY[relation.type];
      if (!kind) {
        lines.push({ family: 'no-model-predicate', pair: `${person.slug}>${relation.to}`, type: relation.type, status: 'catalog-only', claims, legacy });
        continue;
      }
      const pair =
        kind.ordered === 'from-child' || kind.ordered === 'from-companion' ? `${person.slug}>${relation.to}`
          : kind.ordered === 'from-parent' ? `${relation.to}>${person.slug}`
            : unordered(person.slug, relation.to);
      const key = `${kind.family} ${pair}`;
      const seen = catalog.get(key);
      if (seen) {
        catalog.set(key, { ...seen, claims: [...new Set([...(seen.claims ?? []), ...claims])], legacy: seen.legacy && legacy });
        continue;
      }
      catalog.set(key, { family: kind.family, pair, type: relation.type, status: model.has(key) ? 'same' : 'catalog-only', claims, legacy });
    }
  for (const key of model)
    if (!catalog.has(key)) {
      const [family, pair] = key.split(' ') as [TieFamily, string];
      lines.push({ family, pair, status: 'model-only' });
    }
  return [...catalog.values(), ...lines].sort((a, b) => a.family.localeCompare(b.family) || a.pair.localeCompare(b.pair));
}
