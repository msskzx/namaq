import { readFileSync, writeFileSync } from 'node:fs';
import { loadModel } from '../../src/lib/model/load';
import { checkReadings, verifyReadings } from '../../src/lib/model/verification';
import { loadLedger, readingLog } from '../graph/discovery/coverage';
import { excerptRecords, reviewedExcerpts } from '../graph/discovery/excerpts';
import { checkSavedReadings } from '../graph/discovery/request';

const [, , action, path] = process.argv;
const current = verifyReadings(loadModel('.'), '.');
if (action === '--snapshot') {
  writeFileSync(path, JSON.stringify({ readings: [...current], ledger: loadLedger(), excerpts: excerptRecords() }));
} else if (action === '--compare') {
  const { readings, ledger, excerpts } = JSON.parse(readFileSync(path, 'utf8'));
  reviewedExcerpts(excerpts);
  const previous = readingLog(ledger);
  const verified = checkSavedReadings(previous);
  const priorEvidence = new Set(previous.runs.flatMap(run => run.evidence));
  checkReadings(new Map(readings), current, verified, priorEvidence);
} else {
  throw Error('Expected --snapshot FILE or --compare FILE');
}
