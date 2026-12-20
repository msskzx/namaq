import type { DatabaseSync } from 'node:sqlite';
import type { Catalog } from '../catalog/types';
import { entitiesOf } from './checkInputs';
import { openDatabase, type TIE_PREDICATES } from './database';
import { loadModel } from './load';

// see docs/data-pipelines.md
export function buildDatabase(catalog: Catalog): DatabaseSync {
  const { db, problems } = openDatabase(loadModel('.'), entitiesOf(catalog));
  if (!problems.length) return db;
  db.close();
  throw new Error(`the build database refuses rows (npm run data:check):\n${problems.join('\n')}`);
}

export function battleRosters(db: DatabaseSync): Map<string, Set<string>> {
  const rosters = new Map<string, Set<string>>();
  for (const { event, agent } of db.prepare('SELECT event, agent FROM battle_roster').all() as { event: string; agent: string }[])
    (rosters.get(event) ?? rosters.set(event, new Set()).get(event)!).add(agent);
  return rosters;
}

export interface PersonTie { readonly unit: string; readonly assertion: string; readonly predicate: (typeof TIE_PREDICATES)[number]; readonly subject: string; readonly object: string }

export function personTies(db: DatabaseSync): PersonTie[] {
  return db.prepare('SELECT unit, assertion, predicate, subject, object FROM person_tie ORDER BY n').all() as unknown as PersonTie[];
}

export function withDatabase<T>(catalog: Catalog, read: (db: DatabaseSync) => T): T {
  const db = buildDatabase(catalog);
  try {
    return read(db);
  } finally {
    db.close();
  }
}
