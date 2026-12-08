import { readFileSync, writeFileSync } from 'node:fs';
import { eventSlugs } from '../../src/lib/catalog/loadCatalog';
import { loadIdentities, loadTitles } from '../../src/lib/catalog/identity';
import { againstKnown, checkDatabase, knownFailuresFile } from '../../src/lib/model/database';
import { loadModel, ModelShapeError } from '../../src/lib/model/load';

// see docs/data-pipelines.md

async function main() {
  let folders;
  try {
    folders = loadModel('.');
  } catch (error) {
    if (!(error instanceof ModelShapeError)) throw error;
    for (const problem of error.problems) console.error(`FAIL ${problem}`);
    process.exit(1);
  }
  const failing = checkDatabase(folders, { agents: loadIdentities().values(), events: await eventSlugs(), titles: loadTitles().keys() });
  const known = JSON.parse(readFileSync(knownFailuresFile, 'utf8')) as string[];
  const { fresh, fixed } = againstKnown(failing, known);
  if (process.argv.includes('--shrink')) {
    if (fresh.length) {
      for (const line of fresh) console.error(`FAIL ${line}`);
      console.error(`--shrink only takes fixed rows off; fix these ${fresh.length} new rows first`);
      process.exitCode = 1;
      return;
    }
    writeFileSync(knownFailuresFile, `${JSON.stringify(failing.toSorted(), null, 1)}\n`);
    console.log(`${fixed.length} fixed rows taken off ${knownFailuresFile}`);
    return;
  }
  for (const line of fresh) console.error(`FAIL ${line}`);
  for (const line of fixed) console.error(`FIXED ${line} (run npm run data:check -- --shrink)`);
  console.log(`${failing.length} failing rows, ${known.length} known; ${fresh.length} new, ${fixed.length} fixed`);
  if (fresh.length || fixed.length) process.exitCode = 1;
}

void main();
