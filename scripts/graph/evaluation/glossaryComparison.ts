import { DatabaseSync } from 'node:sqlite';
import { reviewedSnapshot, verifyCandidate } from './reviewedGlossary';
import { glossarySnapshot } from './glossarySnapshot';
import { deepStrictEqual, ok } from 'node:assert';
import { mkdtempSync, symlinkSync, unlinkSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { sqliteWriter } from '../writers/sqlite';

function readPhone(path: string) {
  const dir = mkdtempSync(join(tmpdir(), 'namaq-views-'));
  const link = join(dir, 'content.sqlite');
  try {
    symlinkSync(resolve(path), link);
    try {
      return sqliteWriter.read(dir);
    } finally {
      unlinkSync(link);
    }
  } finally {
    rmdirSync(dir);
  }
}

function compare(path: string, mode?: 'frozen' | 'candidate') {
  const db = new DatabaseSync(path, { readOnly: true });
  try {
    const projected = !!db.prepare("SELECT 1 FROM pragma_table_info('fact') WHERE name='role'").get();
    if (mode === 'frozen') {
      ok(!projected, 'Expected previous schema');
      const passage = db.prepare('SELECT record FROM source_passage WHERE id = ?');
      return reviewedSnapshot(readPhone(path), id => {
        const row = passage.get(id);
        ok(typeof row?.record === 'string', 'Missing frozen passage ' + id);
        return JSON.parse(row.record);
      });
    }
    if (mode === 'candidate') ok(projected, 'Expected projected schema');
    const graph = readPhone(path);
    if (mode === 'candidate') verifyCandidate(graph);
    const result = glossarySnapshot(graph, projected);
    ok(result.facts && result.links, 'Expected a populated phone graph');
    return result;
  } finally {
    db.close();
  }
}

const paths = process.argv.slice(2);
const reviewed = paths[0] === '--from=48f090457';
if (reviewed) {
  paths.shift();
  ok(paths.length === 2, 'Pass the frozen database and one candidate');
}
ok(paths.length, 'Pass one or more phone databases');
const [first, ...rest] = reviewed
  ? [compare(paths[0], 'frozen'), compare(paths[1], 'candidate')]
  : paths.map(path => compare(path));
for (const result of rest) deepStrictEqual(result, first);
console.log(JSON.stringify(first, null, 2));
