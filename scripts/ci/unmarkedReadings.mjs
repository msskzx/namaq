import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const path = 'data/graph/decisions/unmarked-readings.json';
const initial = '7520426abb4c220754fddeaacf0210621aa11116b29292569113fdcdc561b7f4';

function entries(text) {
  const revisions = new Map();
  for (const row of JSON.parse(text)) {
    if (!Array.isArray(row) || row.length !== 3 || !row.every(value => typeof value === 'string' && value)) {
      throw Error('Invalid verification exemption');
    }
    const [unit, assertion, revision] = row;
    const key = JSON.stringify([unit, assertion]);
    if (revisions.has(key)) throw Error('Duplicate verification exemption ' + key);
    revisions.set(key, revision);
  }
  return revisions;
}

export function checkExemptions(base, current) {
  if (base === undefined) {
    if (createHash('sha256').update(current).digest('hex') !== initial) throw Error('Unexpected initial verification exemptions');
    return;
  }
  const allowed = entries(base);
  for (const [key, revision] of entries(current)) {
    if (allowed.get(key) !== revision) throw Error('Verification required for ' + key);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const ref = process.argv[2];
  const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
  const base = git('ls-tree', ref, '--', path) ? git('show', ref + ':' + path) : undefined;
  checkExemptions(base, readFileSync(path, 'utf8'));
}
