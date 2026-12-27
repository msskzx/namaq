import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { CUTS } from './cut';
import { download, intactCopy, keptAt, LOCK, readLock, sha256 } from './pinned';

// see docs/data-pipelines.md
const [name, flag, file] = process.argv.slice(2);
const lock = readLock();
const input = lock[name];
if (!input || (flag !== undefined && (flag !== '--from' || !file)))
  throw new Error(`usage: npm run graph:ingest -- --pin <name> [--from <file>], one of: ${Object.keys(lock).join(', ')}`);
const full = file ? readFileSync(file) : download(input.url);
const from = sha256(full);
const rule = CUTS[name];
const bytes = rule ? rule.cut(full) : full;
const next = { ...input, sha256: sha256(bytes), ...(rule && { cut: { from, removed: rule.removed } }) };
if (next.sha256 === input.sha256 && (!input.copy || intactCopy(keptAt(input), input.sha256))) console.log(`${name}: unchanged (${from})`);
else {
  console.log(`${name}: ${input.sha256} -> ${next.sha256}`);
  if (input.copy) {
    mkdirSync(dirname(keptAt(input)), { recursive: true });
    writeFileSync(keptAt(input), bytes);
  }
  writeFileSync(LOCK, `${JSON.stringify({ ...lock, [name]: next }, null, 2)}\n`);
}
