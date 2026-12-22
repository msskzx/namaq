import { CATALOG_DIRS, loadCatalog } from '../../src/lib/catalog/loadCatalog';
import { type Outputs, writeBuild } from '../build/manifest';
import { CONTENT_FILES } from './content';
import { PHONE_DB, PHONE_LOCK, sizeOf, writePhoneDatabase } from './phoneDatabase';

export async function phoneDbOutputs(): Promise<Outputs> {
  const tables = writePhoneDatabase(await loadCatalog());
  return { [PHONE_LOCK]: `${JSON.stringify({ tables }, null, 1)}\n` };
}

const megabytes = (bytes: number) => `${(bytes / 1e6).toFixed(1)} MB`;

if (process.argv[1]?.endsWith('buildPhoneDb.ts')) void writeBuild('phone:db', [...CATALOG_DIRS, 'data/entities', 'data/hadith/sahih', 'data/history/batches', 'data/works', 'shared/data/quran/surahs.json', ...CONTENT_FILES], phoneDbOutputs).then(() => {
  const { bytes, gzip } = sizeOf();
  console.log(`${PHONE_DB}: ${megabytes(bytes)}, ${megabytes(gzip)} gzipped`);
});
