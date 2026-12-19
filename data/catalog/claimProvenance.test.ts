import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadIdentities } from '@/lib/catalog/identity';
import { legacyUnreviewed, type Provenance } from '@/lib/catalog/types';

// Checked against the batches themselves, so editing either side alone fails.
const batchesRoot = 'data/history/batches';
const batches = readdirSync(batchesRoot).map((dir) => ({
  dir,
  ...(JSON.parse(readFileSync(join(batchesRoot, dir, 'batch.json'), 'utf8')) as {
    claims: { key: string; subjectKind: string; subjectSlug: string }[];
    accounts: { subjectKind: string; subjectSlug: string }[];
  }),
}));
const identities = loadIdentities();
const declared = new Set(batches.flatMap((batch) => batch.claims.map((claim) => claim.key)));

function modules(dir: string) {
  return readdirSync(dir)
    .filter((file) => file.endsWith('.ts') && !file.endsWith('.test.ts'))
    .map((file) => `${dir}/${file}`);
}

const paths = [...modules('data/entities/battles'), ...modules('data/entities/events'), ...modules('data/catalog/utterances')];

/** Every `claims` array anywhere in a module, however deeply nested. */
function provenances(node: unknown, where: string): [string, Provenance][] {
  if (Array.isArray(node)) return node.flatMap((item, i) => provenances(item, `${where}[${i}]`));
  if (node === null || typeof node !== 'object') return [];

  return Object.entries(node).flatMap(([key, value]) =>
    key === 'claims' ? [[where, value as Provenance]] : provenances(value, `${where}.${key}`),
  );
}

describe('every catalog module', () => {
  it.each(paths)('%s cites only claims a batch declares', async (path) => {
    const file = (await import(resolve(path))).default;
    const cited = provenances(file, path);

    // A story may stand on its reports alone, which stories.test.ts checks word for word against the source.
    if (!file.reports?.length) expect(cited.length).toBeGreaterThan(0);
    const unknown = cited.flatMap(([where, claims]) =>
      claims === legacyUnreviewed ? [] : claims.filter((key) => !declared.has(key)).map((key) => `${where}: ${key}`),
    );
    expect(unknown).toEqual([]);
  });

  // A batch reads an entry about someone, who has a record (docs/person-identity.md).
  it.each(batches.map((batch) => batch.dir))('%s has a record for the person its account covers', (dir) => {
    const batch = batches.find((candidate) => candidate.dir === dir)!;
    const people = batch.accounts.filter((account) => account.subjectKind === 'PERSON');

    expect(people.length).toBeGreaterThan(0);
    people.forEach((account) => expect(identities.has(account.subjectSlug), account.subjectSlug).toBe(true));
  });
});
