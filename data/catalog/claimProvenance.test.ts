import { expect, it } from 'vitest';
import { loadCatalog } from '@/lib/catalog/loadCatalog';
import { catalogCitations } from '@/lib/catalog/provenance';
import { claimQuotes } from '@/lib/model/checkInputs';
import passages from '../graph/readings/catalog-passages.json';

it('backs battle, event and ordering claims with their own catalog passages', async () => {
  const catalog = { ...await loadCatalog(), utterances: [] };
  const declared = new Set(passages.map(({ key }) => key));
  const claims = new Set(catalogCitations(catalog).flatMap(({ claims }) => claims));
  expect(claims.size).toBeGreaterThan(0);
  expect([...claims].filter((key) => !declared.has(key))).toEqual([]);
  expect(new Set(claimQuotes(catalog).map(({ key }) => key))).toEqual(claims);
});
