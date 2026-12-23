import { join } from 'node:path';
import { catalogSelections } from '@/lib/model/checkInputs';
import { siyarSource } from '@/lib/history/siyarSelection';
import { catalogFacts } from '@/lib/model/buildDatabase';
import { loadModel } from '@/lib/model/load';
import type { Catalog } from './types';
import { identityRoot, loadIdentities } from './identity';
import { validateCatalog, type CatalogIssue } from './validateCatalog';

export function checkCatalog(catalog: Catalog, root = process.cwd()): CatalogIssue[] {
  const claimSources = new Map(catalogSelections(catalog).map(({ key }) => [key, [siyarSource]]));
  const spans = new Set(
    loadModel(root).flatMap((folder) => folder.units.flatMap((file) => file.spans.map((span) => `${file.unit.id}#${span.id}`))),
  );
  return validateCatalog(catalog, {
    people: new Set(loadIdentities(join(root, identityRoot)).keys()),
    claims: new Set(claimSources.keys()),
    spans,
    facts: catalogFacts(catalog),
    claimSources,
  });
}
