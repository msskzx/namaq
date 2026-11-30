import { legacyUnreviewed, type CatalogPersonFile } from '@/lib/catalog/types';

/**
 * Carried from neo4j/graphSeedData*.ts, whose node declaration is retired
 * with the rest. The catalog owns this subject's edges now, so they live
 * here or not at all.
 */
const muadhIbnAlNuman = {
  kind: 'PERSON',
  slug: 'muadh-ibn-al-numan',
  hasProfile: false,
  fields: {
  },
  titles: [],
  relations: [
    { type: 'SON', inverse: 'FATHER', to: 'al-numan-ibn-imri-al-qays', claims: legacyUnreviewed },
  ],
} satisfies CatalogPersonFile;

export default muadhIbnAlNuman;
