import type { DatabaseSync } from 'node:sqlite';
import type { Catalog } from '../catalog/types';
import { entitiesOf } from './checkInputs';
import { openDatabase, type TIE_PREDICATES } from './database';
import { eventFacts, type EventFacts } from './eventFacts';
import { loadModel } from './load';

// see docs/data-pipelines.md
export function buildDatabase(catalog: Catalog, folders = loadModel('.')): DatabaseSync {
  const { db, problems } = openDatabase(folders, entitiesOf(catalog, undefined, folders));
  if (!problems.length) return db;
  db.close();
  throw new Error(`the build database refuses rows (npm run graph:validate -- --only=integrity):\n${problems.join('\n')}`);
}

export interface PersonTie { readonly unit: string; readonly assertion: string; readonly predicate: (typeof TIE_PREDICATES)[number]; readonly subject: string; readonly object: string }

export function withDatabase<T>(catalog: Catalog, read: (db: DatabaseSync) => T, folders?: ReturnType<typeof loadModel>): T {
  const db = buildDatabase(catalog, folders);
  try {
    return read(db);
  } finally {
    db.close();
  }
}

export const catalogFacts = (catalog: Catalog): EventFacts => withDatabase(catalog, db => eventFacts(db, loadModel('.')));
