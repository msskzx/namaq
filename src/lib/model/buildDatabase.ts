import type { DatabaseSync } from 'node:sqlite';
import type { AppCite } from '@shared/battles/battle';
import type { Catalog } from '../catalog/types';
import { entitiesOf } from './checkInputs';
import { openDatabase, type TIE_PREDICATES } from './database';
import { eventFacts, quotesOf, statementReader, type EventFacts } from './eventFacts';
import { loadModel } from './load';

// see docs/data-pipelines.md
export function buildDatabase(catalog: Catalog, folders = loadModel('.')): DatabaseSync {
  const { db, problems } = openDatabase(folders, entitiesOf(catalog, undefined, undefined, folders));
  if (!problems.length) return db;
  db.close();
  throw new Error(`the build database refuses rows (npm run data:check):\n${problems.join('\n')}`);
}

/** One shown attendance: whether the sources disagree on it («على خلاف»), whom his own quote puts him beside, and whether he was killed there. */
export interface RosterEntry { readonly disputed: boolean; readonly side?: string; readonly killed?: true; readonly refs: readonly AppCite[] }

export function battleRosters(db: DatabaseSync, folders = loadModel('.')): Map<string, Map<string, RosterEntry>> {
  const read = statementReader(folders);
  const quoted = db.prepare('SELECT unit, statement FROM roster_quote WHERE event = ? AND agent = ? ORDER BY n, ord');
  const rosters = new Map<string, Map<string, RosterEntry>>();
  for (const { event, agent, disputed, side, killed } of db.prepare('SELECT event, agent, disputed, side, killed FROM battle_roster').all() as { event: string; agent: string; disputed: number; side: string | null; killed: number }[]) {
    const refs = quotesOf((quoted.all(event, agent) as { unit: string; statement: string }[]).flatMap(read));
    (rosters.get(event) ?? rosters.set(event, new Map()).get(event)!).set(agent, { disputed: disputed === 1, ...(side !== null && { side }), ...(killed && { killed: true as const }), refs });
  }
  return rosters;
}

export interface PersonTie { readonly unit: string; readonly assertion: string; readonly predicate: (typeof TIE_PREDICATES)[number]; readonly subject: string; readonly object: string }

export function personTies(db: DatabaseSync): PersonTie[] {
  return db.prepare('SELECT unit, assertion, predicate, subject, object FROM person_tie ORDER BY n').all() as unknown as PersonTie[];
}

export function withDatabase<T>(catalog: Catalog, read: (db: DatabaseSync) => T, folders?: ReturnType<typeof loadModel>): T {
  const db = buildDatabase(catalog, folders);
  try {
    return read(db);
  } finally {
    db.close();
  }
}

export const catalogFacts = (catalog: Catalog): EventFacts => withDatabase(catalog, db => eventFacts(db, loadModel('.')));
