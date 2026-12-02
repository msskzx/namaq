import { legacyUnreviewed, type CatalogPersonFile } from '@/lib/catalog/types';

/**
 * Carried from neo4j/graphSeedData*.ts, whose node declaration is retired
 * with the rest. The catalog owns this subject's edges now, so they live
 * here or not at all. No batch has read this far into the nasab yet, so
 * every link stays on the legacy marker.
 */
const laythIbnBukayr = {
  kind: 'PERSON',
  slug: 'layth-ibn-bukayr',
  hasProfile: false,
  fields: {
  },
  titles: [],
  relations: [
    { type: 'SON', inverse: 'FATHER', to: 'bukayr-ibn-abd-manat', claims: legacyUnreviewed },
  ],
} satisfies CatalogPersonFile;

export default laythIbnBukayr;
