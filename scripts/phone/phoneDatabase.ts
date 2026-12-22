import type { WorkFolder } from '../../src/lib/model/types';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { gzipSync } from 'node:zlib';
import type { Catalog } from '../../src/lib/catalog/types';
import { buildDatabase } from '../../src/lib/model/buildDatabase';
import { writeContent } from './content';

// see docs/data-pipelines.md

export const PHONE_DB = '.cache/phone/namaq.db';
export const PHONE_LOCK = 'shared/db.lock.json';
export const CHECK_ONLY = ['record', 'standing_referent', 'unquoted'];

export interface TableLock { readonly rows: number; readonly sha256: string; readonly schema: string }

export const LOOKUPS: Record<string, readonly string[]> = {
  battle_roster: ['event'],
  roster_source: ['event, agent'],
  person_tie: ['subject', 'object'],
  link_end: ['end_id'],
};

function materialize(db: DatabaseSync, view: string) {
  db.exec(`CREATE TEMP TABLE "seen_${view}" AS SELECT * FROM "${view}"`);
  const columns = (db.prepare(`PRAGMA table_info("${view}")`).all() as { name: string; type: string }[]).map(({ name, type }) => {
    const kinds = (db.prepare(`SELECT DISTINCT typeof("${name}") AS kind FROM "seen_${view}"`).all() as { kind: string }[]).map(row => row.kind);
    const values = kinds.filter(kind => kind !== 'null');
    if (new Set(values).size > 1) throw new Error(`${view}.${name} holds ${values.join(' and ')} values`);
    const declared = ['TEXT', 'INTEGER', 'REAL'].includes(type.toUpperCase()) ? type.toUpperCase() : values.length && values.every(kind => kind === 'integer') ? 'INTEGER' : 'TEXT';
    return `"${name}" ${declared}${kinds.includes('null') ? '' : ' NOT NULL'}`;
  });
  db.exec(`CREATE TABLE "derived_${view}" (${columns.join(', ')})`);
  db.exec(`INSERT INTO "derived_${view}" SELECT * FROM "seen_${view}"`);
  db.exec(`DROP TABLE "seen_${view}"`);
}

const names = (db: DatabaseSync, type: 'table' | 'view') =>
  (db.prepare(`SELECT name FROM sqlite_master WHERE type = ? AND name NOT LIKE 'sqlite_%' ORDER BY rowid`).all(type) as { name: string }[]).map(row => row.name);

export function writePhoneDatabase(catalog: Catalog, path = PHONE_DB, folders?: WorkFolder[], outputs?: Record<string, string>) {
  const build = buildDatabase(catalog, folders);
  mkdirSync(dirname(path), { recursive: true });
  rmSync(path, { force: true });
  try {
    build.exec(`VACUUM INTO '${path.replaceAll("'", "''")}'`);
  } finally {
    build.close();
  }
  const db = new DatabaseSync(path);
  try {
    db.exec('BEGIN');
    const all = names(db, 'view');
    const views = all.filter(view => !CHECK_ONLY.includes(view));
    for (const view of views) materialize(db, view);
    for (const view of [...all].reverse()) db.exec(`DROP VIEW "${view}"`);
    for (const view of views) db.exec(`ALTER TABLE "derived_${view}" RENAME TO "${view}"`);
    for (const table of CHECK_ONLY.filter(name => !all.includes(name))) db.exec(`DROP TABLE "${table}"`);
    writeContent(db, outputs);
    for (const [table, keys] of Object.entries(LOOKUPS)) for (const key of keys) db.exec(`CREATE INDEX "${table}_by_${key.replace(/\W+/g, '_')}" ON "${table}" (${key})`);
    db.exec('COMMIT');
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
    const schema = (db.prepare(`SELECT sql FROM sqlite_master WHERE tbl_name = ? AND sql IS NOT NULL ORDER BY type DESC, name`).all(table) as { sql: string }[]).map(row => row.sql).join(';\n');
    return [table, { rows: rows.length, sha256: hash.digest('hex'), schema: createHash('sha256').update(schema).digest('hex') }];
  }));
}

export function sizeOf(path = PHONE_DB) {
  return { bytes: statSync(path).size, gzip: gzipSync(readFileSync(path)).length };
}
