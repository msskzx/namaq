import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { loadBatch } from '../../src/lib/history/loadBatch';
import { checkApproval } from '../../src/lib/history/batchSchema';
import { catalogCitations } from '../../src/lib/catalog/provenance';
import type { Catalog } from '../../src/lib/catalog/types';
import { loadCatalog } from '../../src/lib/catalog/loadCatalog';
import { checkCatalog } from '../../src/lib/catalog/catalogCheck';

function unreviewedBatches(catalog: Catalog) {
  const batchesRoot = 'data/history/batches';
  const batches = readdirSync(batchesRoot).map((dir) => ({ dir, batch: loadBatch(join(batchesRoot, dir)).batch }));
  const cited = catalogCitations(catalog);
  return batches.flatMap(({ dir, batch }) => {
    const approval = checkApproval(batch);
    if (approval.approved) return [];
    const keys = new Set(batch.claims.map((claim) => claim.key));
    return [{ batch: dir, reason: approval.reason, values: cited.filter(({ claims }) => claims.some((key) => keys.has(key))).length }];
  });
}

async function main() {
  const catalog = await loadCatalog();
  const issues = checkCatalog(catalog);
  const unreviewed = unreviewedBatches(catalog);

  console.log(
    `catalog: ${catalog.battles.length} battles, ${catalog.events.length} events, ` +
      `${catalog.utterances.length} utterances, ${(catalog.orderings ?? []).length} orderings`,
  );
  if (unreviewed.length > 0) {
    console.log(`without publication approval at their current revision: ${unreviewed.length} batch(es)`);
    unreviewed.forEach(({ batch, reason, values }) => console.log(`  ${batch}: ${values} catalog value(s) cite it; ${reason}`));
  }

  if (issues.length === 0) {
    console.log('no issues');
    return;
  }
  issues.forEach((issue) => console.log(`  ${issue.path}: ${issue.message}`));
  console.log(`${issues.length} issue(s)`);
  process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
