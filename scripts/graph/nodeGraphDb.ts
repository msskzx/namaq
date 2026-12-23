import type { DatabaseSync } from 'node:sqlite';
import type { GraphDb, SyncDb } from '../../mobile/src/lib/graph/db';

export function nodeGraphDb(db: DatabaseSync): GraphDb & SyncDb {
  return {
    getFirstSync<T>(sql: string, ...args: (string | number)[]) {
      return (db.prepare(sql).get(...args) ?? null) as T | null;
    },
    getAllSync<T>(sql: string, ...args: (string | number)[]) {
      return db.prepare(sql).all(...args) as T[];
    },
    async getAllAsync<T>(sql: string, ...args: (string | number)[]) {
      return db.prepare(sql).all(...args) as T[];
    },
    async getFirstAsync<T>(sql: string, ...args: (string | number)[]) {
      return (db.prepare(sql).get(...args) ?? null) as T | null;
    },
  };
}
