import { Asset } from 'expo-asset';
import { configureWeb, deserializeDatabaseAsync } from 'expo-sqlite';

// see docs/adr/0041-one-search-finds-whole-words.md
configureWeb({ wasmURL: require('../../assets/wa-sqlite-fts5.wasm') });

// see mobile/README.md
Reflect.deleteProperty(Atomics, 'pause');

async function open() {
  const asset = Asset.fromModule(require('../../.appdata/namaq.db'));
  const response = await fetch(asset.uri);
  if (!response.ok) throw Error('Phone database unavailable ' + response.status);
  const db = await deserializeDatabaseAsync(new Uint8Array(await response.arrayBuffer()));
  await db.execAsync('PRAGMA query_only = ON');
  return db;
}

let opening: ReturnType<typeof open> | undefined;

export function openPhoneDb() {
  opening ??= open().catch((error: unknown) => {
    opening = undefined;
    throw error;
  });
  return opening;
}
