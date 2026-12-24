import { writeFileSync } from 'node:fs';
import { download, LOCK, readLock, sha256 } from './pinned';

// see docs/plans/data-pipeline/plan.md
const [name] = process.argv.slice(2);
const lock = readLock();
if (!name || !lock[name]) throw new Error(`usage: npm run graph:ingest -- --pin <name>, one of: ${Object.keys(lock).join(', ')}`);
const got = sha256(download(lock[name].url));
if (got === lock[name].sha256) console.log(`${name}: unchanged (${got})`);
else {
  console.log(`${name}: ${lock[name].sha256} -> ${got}`);
  lock[name] = { ...lock[name], sha256: got };
  writeFileSync(LOCK, `${JSON.stringify(lock, null, 2)}\n`);
}
