import { Asset } from 'expo-asset';
import { Directory, File, FileMode } from 'expo-file-system';
import { defaultDatabaseDirectory, openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
import { reportError } from '@shared/errors';
import { partName, phoneDbName, staleDatabases } from '@shared/phoneDb';
import { inflatePhone } from './inflatePhone';

const FILE = require('../../.appdata/namaq.dbz');
const { size, sha256 }: { size: number; sha256: string } = require('../../.appdata/namaq.json');

let opening: Promise<SQLiteDatabase> | undefined;

async function install(folder: Directory, name: string, copy: File) {
  const asset = await Asset.fromModule(FILE).downloadAsync();
  if (!asset.localUri) throw Error('Missing phone database archive');
  folder.create({ intermediates: true, idempotent: true });
  const part = new File(folder, partName(name));
  part.create({ overwrite: true });
  try {
    const input = new File(asset.localUri).open(FileMode.ReadOnly);
    try {
      const output = part.open(FileMode.WriteOnly);
      try {
        await inflatePhone(n => input.readBytes(n), bytes => output.writeBytesSync(bytes), size);
      } finally {
        output.close();
      }
    } finally {
      input.close();
    }
    if (part.size !== size || await part.digest('SHA-256') !== sha256) throw Error('Invalid phone database');
    await part.move(copy, { overwrite: true });
  } catch (error) {
    if (part.exists) part.delete();
    throw error;
  }
}

async function place(again: boolean) {
  const name = phoneDbName(sha256);
  const folder = new Directory(defaultDatabaseDirectory);
  const copy = new File(folder, name);
  if (again || !copy.exists || copy.size !== size) await install(folder, name, copy);
  const db = await openDatabaseAsync(name);
  try {
    await db.execAsync('PRAGMA query_only = ON');
    const people = await db.getFirstAsync<{ n: number; entries: number }>(
      'SELECT count(*) AS n, count(siyar) AS entries FROM app_biography',
    );
    if (!people?.n || !people.entries) throw new Error(`the phone database ${name} holds no biographies or readings`);
  } catch (error) {
    await db.closeAsync();
    throw error;
  }
  const entries = folder.list();
  const stale = new Set(staleDatabases(entries.map(entry => entry.name), name));
  for (const entry of entries) if (stale.has(entry.name)) entry.delete();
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
