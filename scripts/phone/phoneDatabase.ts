import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { gzipSync } from 'node:zlib';
import type { Catalog } from '../../src/lib/catalog/types';
import { buildDatabase } from '../../src/lib/model/buildDatabase';

// see docs/data-pipelines.md

export const PHONE_DB = '.cache/phone/namaq.db';
export const PHONE_LOCK = 'shared/db.lock.json';
export const CHECK_ONLY = ['record', 'standing_referent', 'unquoted'];

export interface TableLock { readonly rows: number; readonly sha256: string }

const names = (db: DatabaseSync, type: 'table' | 'view') =>
  (db.prepare(`SELECT name FROM sqlite_master WHERE type = ? AND name NOT LIKE 'sqlite_%' ORDER BY rowid`).all(type) as { name: string }[]).map(row => row.name);

export function writePhoneDatabase(catalog: Catalog, path = PHONE_DB) {
  const build = buildDatabase(catalog);
  mkdirSync(dirname(path), { recursive: true });
  rmSync(path, { force: true });
  try {
    build.exec(`VACUUM INTO '${path.replaceAll("'", "''")}'`);
  } finally {
    build.close();
  }
  const db = new DatabaseSync(path);
  try {
    const views = names(db, 'view');
    for (const view of views) db.exec(`CREATE TABLE "derived_${view}" AS SELECT * FROM "${view}"`);
    for (const view of [...views].reverse()) db.exec(`DROP VIEW "${view}"`);
    for (const view of views) db.exec(`ALTER TABLE "derived_${view}" RENAME TO "${view}"`);
    for (const table of CHECK_ONLY) db.exec(`DROP TABLE "${table}"`);
    db.exec('VACUUM');
    return lockOf(db);
  } finally {
    db.close();
  }
}

export function lockOf(db: DatabaseSync): Record<string, TableLock> {
  return Object.fromEntries(names(db, 'table').sort().map(table => {
    const columns = (db.prepare(`PRAGMA table_info("${table}")`).all() as { name: string }[]).map(column => column.name);
    const rows = db.prepare(`SELECT * FROM "${table}" ORDER BY ${columns.map((_, i) => i + 1).join(', ')}`).all();
    const hash = createHash('sha256');
    for (const row of rows) hash.update(`${JSON.stringify(columns.map(column => (row as Record<string, unknown>)[column]))}\n`);
    return [table, { rows: rows.length, sha256: hash.digest('hex') }];
  }));
}

export function sizeOf(path = PHONE_DB) {
  return { bytes: statSync(path).size, gzip: gzipSync(readFileSync(path)).length };
}
