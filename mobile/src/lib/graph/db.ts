export interface GraphDb {
  getAllAsync<T>(sql: string, ...args: (string | number)[]): Promise<T[]>;
  getFirstAsync<T>(sql: string, ...args: (string | number)[]): Promise<T | null>;
}

export interface SyncDb {
  getFirstSync<T>(sql: string, ...args: (string | number)[]): T | null;
  getAllSync<T>(sql: string, ...args: (string | number)[]): T[];
}

export async function evidence<T>(db: GraphDb, ref: string): Promise<T> {
  const row = await db.getFirstAsync<{ record: string }>('SELECT record FROM evidence WHERE id = ?', ref);
  if (!row) throw Error('Missing source ' + ref);
  const record = JSON.parse(row.record);
  if ((record.evidence?.id ?? record.witness?.id) !== ref) throw Error('Mismatched source ' + ref);
  return record;
}
