import { loadCatalog } from '../../src/lib/catalog/loadCatalog';
import { awaitingEvidence, catalogProvenance } from '../../src/lib/catalog/provenance';

async function main() {
  const catalog = await loadCatalog();
  const all = catalogProvenance(catalog);
  const owed = awaitingEvidence(catalog);

  console.log(
    `catalog: ${catalog.battles.length} battles, ${catalog.events.length} events, ` +
      `${catalog.utterances.length} utterances`,
  );
  console.log(`values: ${all.length - owed.length} cited, ${owed.length} awaiting evidence`);
  if (owed.length === 0) return;

  const bySubject = new Map<string, string[]>();
  owed.forEach((value) => bySubject.set(value.subject, [...(bySubject.get(value.subject) ?? []), value.path]));

  console.log('\nawaiting evidence:');
  [...bySubject]
    .sort(([a], [b]) => a.localeCompare(b))
    .forEach(([subject, paths]) => console.log(`  ${subject.padEnd(34)} ${paths.length}  ${paths.join(', ')}`));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
