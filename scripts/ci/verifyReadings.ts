import { readFileSync, writeFileSync } from 'node:fs';
import { loadModel } from '../../src/lib/model/load';
import { checkReadings, verifyReadings } from '../../src/lib/model/verification';
import { loadLedger, readingLog } from '../graph/discovery/coverage';
import { checkSavedReadings } from '../graph/discovery/request';

const [, , action, path] = process.argv;
const current = verifyReadings(loadModel('.'), '.');
if (action === '--snapshot') {
  writeFileSync(path, JSON.stringify({ readings: [...current], ledger: loadLedger() }));
} else if (action === '--compare') {
  const { readings, ledger } = JSON.parse(readFileSync(path, 'utf8'));
  const previous = readingLog(ledger);
  const verified = checkSavedReadings(previous);
  checkReadings(new Map(readings), current, verified, new Set(previous.runs.flatMap(run => run.evidence)));
} else {
  throw Error('Expected --snapshot FILE or --compare FILE');
}
