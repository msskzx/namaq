import type { CatalogPersonFile } from '@/lib/catalog/types';

// Authored from data/history/batches/khalid-ibn-al-bukayr, entry 17: the
// Siyar names him only as Khalid's pact-brother, with no subject of his own
// anywhere in the app until now.
const zaydIbnAlDathinah = {
  kind: 'PERSON',
  slug: 'zayd-ibn-al-dathinah',
  hasProfile: true,
  fields: {
  },
  titles: [],
  relations: [],
} satisfies CatalogPersonFile;

export default zaydIbnAlDathinah;
