import { loadCatalog } from '../../src/lib/catalog/loadCatalog';
import { checkCatalog } from '../../src/lib/catalog/catalogCheck';

async function main() {
  const catalog = await loadCatalog();
  const { issues, unprofiled, unreviewed } = await checkCatalog(catalog);

  console.log(
    `catalog: ${catalog.people.length} people, ${catalog.battles.length} battles, ${catalog.events.length} events, ` +
      `${catalog.utterances.length} utterances, ${(catalog.orderings ?? []).length} orderings`,
  );
  console.log(`relatives named without a record (UNPROFILED_PEOPLE): ${unprofiled.size}`);
  if (unreviewed.length > 0) {
    console.log(`not reviewed at their current revision: ${unreviewed.length} batch(es)`);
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
