import type { CatalogPersonFile } from '@/lib/catalog/types';

// Authored from data/history/batches/iyas-ibn-al-bukayr, entry 18: the
// Siyar names him only as Iyas's pact-brother, with no subject of his own
// anywhere in the app until now.
const alHarithIbnKhazamah = {
  kind: 'PERSON',
  slug: 'al-harith-ibn-khazamah',
  hasProfile: true,
  fields: {
  },
  titles: [],
  relations: [],
} satisfies CatalogPersonFile;

export default alHarithIbnKhazamah;
