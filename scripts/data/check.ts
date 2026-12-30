import { checkedEntities } from '../../src/lib/model/checkInputs';
import { checkDatabase } from '../../src/lib/model/database';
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
  const failing = checkDatabase(folders, await checkedEntities());
  for (const line of failing) console.error(`FAIL ${line}`);
  console.log(`${failing.length} failing rows`);
  if (failing.length) process.exitCode = 1;
}

void main();
