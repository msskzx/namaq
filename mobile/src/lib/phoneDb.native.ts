import { Asset } from 'expo-asset';
import { Directory, File } from 'expo-file-system';
import { defaultDatabaseDirectory, importDatabaseFromAssetAsync, openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
import { reportError } from '@shared/errors';
import { partName, phoneDbName, staleDatabases } from '@shared/phoneDb';

const FILE = require('../../.appdata/namaq.db');

let opening: Promise<SQLiteDatabase> | undefined;

async function place(again: boolean) {
  const asset = await Asset.fromModule(FILE).downloadAsync();
  if (!asset.hash || !asset.localUri) throw new Error('the phone database asset has no hash or file');
  const size = new File(asset.localUri).size;
  const name = phoneDbName(asset.hash);
  const folder = new Directory(defaultDatabaseDirectory);
  const copy = new File(folder, name);
  if (again || !copy.exists || copy.size !== size) {
    const part = new File(folder, partName(name));
    await importDatabaseFromAssetAsync(part.name, { assetId: FILE, forceOverwrite: true });
    if (part.size !== size) throw new Error(`the phone database copy holds ${part.size} of ${size} bytes`);
    if (copy.exists) copy.delete();
    await part.move(copy);
  }
  const entries = folder.list();
  const stale = new Set(staleDatabases(entries.map(entry => entry.name), name));
  for (const entry of entries) if (stale.has(entry.name)) entry.delete();
  const db = await openDatabaseAsync(name);
  await db.execAsync('PRAGMA query_only = ON');
  const people = await db.getFirstAsync<{ n: number }>('SELECT count(*) AS n FROM person');
  if (!people?.n) {
    await db.closeAsync();
    throw new Error(`the phone database ${name} holds no people`);
  }
  return db;
}

async function open() {
  try {
    return await place(false);
  } catch (first) {
    reportError('phone database: first open', first);
    return place(true);
  }
}

export function openPhoneDb(): Promise<SQLiteDatabase> {
  opening ??= open().catch((error: unknown) => {
    opening = undefined;
    throw error;
  });
  return opening;
}
