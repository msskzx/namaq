import { readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadBatch } from '@/lib/history/loadBatch';
import { checkApproval } from '@/lib/history/batchSchema';
import { loadModel } from '@/lib/model/load';
import type { Catalog } from './types';
import { UNPROFILED_PEOPLE } from './unprofiled';
import { validateCatalog, type CatalogIssue } from './validateCatalog';

export interface UnreviewedBatch {
  readonly batch: string;
  readonly reason: string;
  /** Catalog values that cite one of its claims: what a review of this batch would cover. */
  readonly values: number;
}

export interface CatalogCheck {
  /** Rules the catalog breaks. Empty means it passes. */
  readonly issues: readonly CatalogIssue[];
  /** Relatives named as a plain name with no record of their own (UNPROFILED_PEOPLE), each still named. */
  readonly unprofiled: ReadonlySet<string>;
  /**
   * Batches whose approval does not cover the files as they stand. Review and publish are two gates (owner, 2026-12-01):
   * while the app is being built everything is published, so this is a status to report, not an issue.
   */
  readonly unreviewed: readonly UnreviewedBatch[];
}

async function seedPeople(root: string): Promise<Set<string>> {
  const people = new Set<string>();
  for (const file of readdirSync(join(root, 'prisma')).filter((name) => /^personSeedData\d*\.ts$/.test(name))) {
    const seed = (await import(pathToFileURL(resolve(root, 'prisma', file)).href)) as { people?: { slug: string }[] };
    seed.people?.forEach((person) => people.add(person.slug));
  }
  return people;
}

const unknownPerson = /^unknown person /;

/** Every claim key a catalog value cites, once per value (each `claims` list in the catalog). */
function citedKeys(value: unknown, into: string[][] = []): string[][] {
  if (Array.isArray(value)) value.forEach((item) => citedKeys(item, into));
  else if (value && typeof value === 'object')
    for (const [key, inner] of Object.entries(value)) {
      if (key === 'claims' && Array.isArray(inner) && inner.every((item) => typeof item === 'string')) into.push(inner);
      else citedKeys(inner, into);
    }
  return into;
}

/** The one catalog check: npm run catalog:validate prints it and data/catalog/catalogRules.test.ts expects it to pass. */
export async function checkCatalog(catalog: Catalog, root = process.cwd()): Promise<CatalogCheck> {
  const batchesRoot = join(root, 'data/history/batches');
  const batches = readdirSync(batchesRoot).map((dir) => ({ dir, batch: loadBatch(join(batchesRoot, dir)).batch }));
  const claims = batches.flatMap(({ batch }) => batch.claims);
  const spans = new Set(
    loadModel(root).flatMap((folder) => folder.units.flatMap((file) => file.spans.map((span) => `${file.unit.id}#${span.id}`))),
  );
  const all = validateCatalog(catalog, {
    people: await seedPeople(root),
    claims: new Set(claims.map((claim) => claim.key)),
    spans,
    claimSources: new Map(claims.map((claim) => [claim.key, [...new Set(claim.citations.map((c) => c.sourceSlug))]])),
  });

  const isUnprofiled = (issue: CatalogIssue) =>
    /^people\/[^.]+\.relations\./.test(issue.path) && UNPROFILED_PEOPLE.has(issue.message.replace(unknownPerson, ''));
  const named = new Set(all.filter(isUnprofiled).map((issue) => issue.message.replace(unknownPerson, '')));
  const issues = [
    ...all.filter((issue) => !isUnprofiled(issue)),
    ...[...UNPROFILED_PEOPLE]
      .filter((slug) => !named.has(slug))
      .map((slug) => ({ path: 'src/lib/catalog/unprofiled.ts', message: `${slug} is no longer named without a record: take it off UNPROFILED_PEOPLE` })),
  ];

  const cited = citedKeys(catalog);
  const unreviewed = batches.flatMap(({ dir, batch }) => {
    const approval = checkApproval(batch);
    if (approval.approved) return [];
    const keys = new Set(batch.claims.map((claim) => claim.key));
    return [{ batch: dir, reason: approval.reason, values: cited.filter((list) => list.some((key) => keys.has(key))).length }];
  });

  return { issues, unprofiled: named, unreviewed };
}
