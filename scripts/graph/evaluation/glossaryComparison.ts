import { DatabaseSync } from 'node:sqlite';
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

function compare(path: string) {
  const db = new DatabaseSync(path, { readOnly: true });
  try {
    const projected = !!db.prepare("SELECT 1 FROM pragma_table_info('fact') WHERE name='role'").get();
    const result = glossarySnapshot(readPhone(path), projected);
    ok(result.facts && result.links, 'Expected a populated phone graph');
    return result;
  } finally {
    db.close();
  }
}

const paths = process.argv.slice(2);
ok(paths.length, 'Pass one or more phone databases');
const [first, ...rest] = paths.map(compare);
for (const result of rest) deepStrictEqual(result, first);
console.log(JSON.stringify(first, null, 2));
