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
  const before = new Map<string, { revision: string; verification?: "CHECKED" | "AS_PRINTED" }>(readings);
  const priorEvidence = new Set(previous.runs.flatMap(run => run.evidence));
  for (const [id, entry] of before) {
    if (entry.verification === 'CHECKED' && !priorEvidence.has(id)) before.set(id, {revision:entry.revision});
  }
  checkReadings(before, current, verified, priorEvidence);
} else {
  throw Error('Expected --snapshot FILE or --compare FILE');
}
