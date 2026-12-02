import { readFileSync, writeFileSync } from 'node:fs';
import { eventSlugs } from '../../src/lib/catalog/loadCatalog';
import { loadIdentities } from '../../src/lib/catalog/identity';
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
  const failing = checkDatabase(folders, loadIdentities().keys(), await eventSlugs());
  const known = JSON.parse(readFileSync(knownFailuresFile, 'utf8')) as string[];
  const { fresh, fixed } = againstKnown(failing, known);
  if (process.argv.includes('--shrink')) {
    if (fresh.length) throw new Error(`--shrink only removes fixed rows; ${fresh.length} rows fail that the list does not hold`);
    writeFileSync(knownFailuresFile, `${JSON.stringify(known.filter((line) => !fixed.includes(line)), null, 1)}\n`);
    console.log(`${fixed.length} fixed rows taken off ${knownFailuresFile}`);
    return;
  }
  for (const line of fresh) console.error(`FAIL ${line}`);
  for (const line of fixed) console.error(`FIXED ${line} (run npm run data:check -- --shrink)`);
  console.log(`${failing.length} failing rows, ${known.length} known; ${fresh.length} new, ${fixed.length} fixed`);
  if (fresh.length || fixed.length) process.exitCode = 1;
}

void main();
