import { readFileSync } from 'node:fs';
import type { DatabaseSync } from 'node:sqlite';
import type { Catalog } from '../catalog/types';
import { entitiesOf } from './checkInputs';
import { againstKnown, knownFailuresFile, openDatabase } from './database';
import { loadModel } from './load';

// see docs/data-pipelines.md
export function buildDatabase(catalog: Catalog): DatabaseSync {
  const { db, problems } = openDatabase(loadModel('.'), entitiesOf(catalog));
  const { fresh } = againstKnown(problems, JSON.parse(readFileSync(knownFailuresFile, 'utf8')) as string[]);
  if (!fresh.length) return db;
  db.close();
  throw new Error(`the build database refuses rows (npm run data:check):\n${fresh.join('\n')}`);
}

export function battleRosters(db: DatabaseSync): Map<string, Set<string>> {
  const rosters = new Map<string, Set<string>>();
  for (const { event, agent } of db.prepare('SELECT event, agent FROM battle_roster').all() as { event: string; agent: string }[])
    (rosters.get(event) ?? rosters.set(event, new Set()).get(event)!).add(agent);
  return rosters;
}

export function withDatabase<T>(catalog: Catalog, read: (db: DatabaseSync) => T): T {
  const db = buildDatabase(catalog);
  try {
    return read(db);
  } finally {
    db.close();
  }
}
