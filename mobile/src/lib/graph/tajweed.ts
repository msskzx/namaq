import type { SyncDb } from './db';

export const readTajweed = (db: Pick<SyncDb, 'getFirstSync'>) => (ayah: string) => {
  const row = db.getFirstSync<{ tajweed: string }>('SELECT tajweed FROM app_ayah WHERE address = ?', ayah);
  if (!row) throw Error('Missing tajweed marks of ' + ayah);
  return row.tajweed;
};
