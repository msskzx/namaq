import { mapPassages, resolvePassages, type PassageRow } from './passages';

export interface GraphDb {
  getAllAsync<T>(sql: string, ...args: (string | number)[]): Promise<T[]>;
  getFirstAsync<T>(sql: string, ...args: (string | number)[]): Promise<T | null>;
}

export interface SyncDb {
  getFirstSync<T>(sql: string, ...args: (string | number)[]): T | null;
  getAllSync<T>(sql: string, ...args: (string | number)[]): T[];
}

export async function readSources<T>(db: GraphDb, ids: string[]) {
  const rows = await db.getAllAsync<{ id: string; record: string }>(
    'SELECT id,record FROM source_record WHERE id IN (SELECT value FROM json_each(?))', JSON.stringify(ids));
  const keys = new Set<number>();
  const records = rows.map(({ id, record }) => {
    const data = JSON.parse(record);
    if ((data.evidence?.id ?? data.witness?.id) !== id) throw Error('Mismatched source ' + id);
    if (data.evidence) mapPassages(data.evidence, (key: number) => keys.add(key));
    return { id, data };
  });
  const resolve = resolvePassages(keys.size ? await db.getAllAsync<PassageRow>(
    'SELECT id,record FROM source_passage WHERE id IN (SELECT value FROM json_each(?))', JSON.stringify([...keys])) : []);
  return new Map(records.map(({ id, data }) => [id, resolve<T>(data)]));
}

export async function evidence<T>(db: GraphDb, ref: string): Promise<T> {
  const record = (await readSources<T>(db, [ref])).get(ref);
  if (!record) throw Error('Missing source ' + ref);
  return record;
}
