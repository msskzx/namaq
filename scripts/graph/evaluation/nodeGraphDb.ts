import type { DictionaryDb } from '../../../mobile/src/lib/graph/dictionaries';
import type { DatabaseSync } from 'node:sqlite';
import type { GraphDb } from '../../../mobile/src/lib/graph/db';

export function nodeGraphDb(db: DatabaseSync): GraphDb & DictionaryDb {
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
