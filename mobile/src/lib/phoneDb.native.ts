import { Asset } from 'expo-asset';
import { Directory } from 'expo-file-system';
import { defaultDatabaseDirectory, importDatabaseFromAssetAsync, openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
import { phoneDbName, staleDatabases } from '@shared/phoneDb';

const FILE = require('../../.appdata/namaq.db');

let opening: Promise<SQLiteDatabase> | undefined;

async function open() {
  const asset = Asset.fromModule(FILE);
  if (!asset.hash) throw new Error('the phone database asset has no hash');
  const name = phoneDbName(asset.hash);
  await importDatabaseFromAssetAsync(name, { assetId: FILE });
  const entries = new Directory(defaultDatabaseDirectory).list();
  const stale = new Set(staleDatabases(entries.map(entry => entry.name), name));
  for (const entry of entries) if (stale.has(entry.name)) entry.delete();
  return openDatabaseAsync(name);
}

export function openPhoneDb(): Promise<SQLiteDatabase> {
  opening ??= open().catch((error: unknown) => {
    opening = undefined;
    throw error;
  });
  return opening;
}
