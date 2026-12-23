import type { PhonePools } from '../../../../shared/quiz/poolData';

type PoolDb = { getFirstSync<T>(sql: string, kind: string): T | null };

export function readPools(db: PoolDb) {
  const loaded = new Map<keyof PhonePools, PhonePools[keyof PhonePools]>();
  return function read<K extends keyof PhonePools>(kind: K): PhonePools[K] {
    if (!loaded.has(kind)) {
      const row = db.getFirstSync<{ record: string }>('SELECT record FROM quiz_pool WHERE kind = ?', kind);
      if (!row) throw Error('Missing quiz pool ' + kind);
      loaded.set(kind, JSON.parse(row.record));
    }
    return loaded.get(kind) as PhonePools[K];
  };
}
