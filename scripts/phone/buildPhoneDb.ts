import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { WorkFolder } from '../../src/lib/model/types';
import { CATALOG_DIRS, loadCatalog } from '../../src/lib/catalog/loadCatalog';
import { type Outputs, writeBuild } from '../build/manifest';
import { CONTENT_FILES } from './content';
import { PHONE_DB, PHONE_LOCK, sizeOf, writePhoneDatabase } from './phoneDatabase';

export async function phoneDbOutputs(path: string, folders?: WorkFolder[], outputs?: Outputs): Promise<Outputs> {
  const tables = writePhoneDatabase(await loadCatalog(), path, folders, outputs);
  return { [PHONE_LOCK]: `${JSON.stringify({ tables }, null, 1)}\n` };
}

export async function verifyPhoneDbOutputs() {
  const dir = mkdtempSync(join(tmpdir(), 'namaq-check-'));
  try {
    return await phoneDbOutputs(join(dir, 'namaq.db'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const megabytes = (bytes: number) => `${(bytes / 1e6).toFixed(1)} MB`;

if (process.argv[1]?.endsWith('buildPhoneDb.ts')) void writeBuild('phone:db', [...CATALOG_DIRS, 'data/entities', 'data/hadith/sahih', 'data/history/batches', 'data/works', 'shared/data/quran/surahs.json', 'shared/data/tarajim/people.json', ...CONTENT_FILES], () => phoneDbOutputs(PHONE_DB)).then(() => {
  const { bytes, gzip } = sizeOf();
  console.log(`${PHONE_DB}: ${megabytes(bytes)}, ${megabytes(gzip)} gzipped`);
});
