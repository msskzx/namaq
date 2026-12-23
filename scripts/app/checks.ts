import { createHash } from 'node:crypto';
import { deepStrictEqual as equal } from 'node:assert';
import type { DatabaseSync } from 'node:sqlite';
import type { PhonePools } from '../../shared/quiz/poolData';
import { readPools } from '../../mobile/src/lib/graph/pools';
import { nodeGraphDb } from '../graph/nodeGraphDb';
import { canonical, digest } from '../graph/assembly/records';

export type PhoneChecks = {
  graph: string;
  tables: string[];
  state: string;
  annotations: string;
  gharib: string;
  people: string;
  pools: Record<string, string>;
};

export function graphTables(db: DatabaseSync) {
  return db.prepare("SELECT name FROM sqlite_schema WHERE type='table' ORDER BY name").all().map(row => String(row.name));
}

export function graphState(db: DatabaseSync, tables: string[]) {
  const hash = createHash('sha256');
  const schema = db.prepare('SELECT type,name,sql FROM sqlite_schema WHERE tbl_name=? ORDER BY type,name');
  for (const name of tables) {
    hash.update(JSON.stringify(schema.all(name)));
    const table = '"' + name.replaceAll('"', '""') + '"';
    for (const row of db.prepare('SELECT * FROM ' + table + ' NOT INDEXED').iterate()) hash.update(JSON.stringify(row));
  }
  return hash.digest('hex');
}

export function checksum(value: unknown) {
  return digest(canonical(value));
}

export function poolChecksums(pools: PhonePools) {
  return Object.fromEntries(Object.entries(pools).map(([kind, rows]) => [kind, checksum(rows)]));
}

export function checkStudy(db: DatabaseSync, annotations: string, pools: Record<string, string>) {
  const rows = db.prepare(`SELECT address, branch, lemma_ids, word_keys
    FROM ayah JOIN app_ayah USING(address) ORDER BY surah, verse`).all();
  equal(checksum(rows.map(row => [row.address, row.branch, row.lemma_ids, row.word_keys])), annotations, 'Ayah study data');
  equal(db.prepare('SELECT kind FROM quiz_pool ORDER BY kind').all().map(row => row.kind), Object.keys(pools).sort());
  const read = readPools(nodeGraphDb(db));
  for (const kind of Object.keys(pools) as (keyof PhonePools)[]) equal(checksum(read(kind)), pools[kind], kind);
}
