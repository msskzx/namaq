import { legacyUnreviewed, type CatalogPersonFile } from '@/lib/catalog/types';

/**
 * Carried from neo4j/graphSeedData*.ts, whose node declaration is retired
 * with the rest. The catalog owns this subject's edges now, so they live
 * here or not at all. No batch has read this far into the nasab yet, so
 * every link stays on the legacy marker.
 */
const hashimIbnSaidAlSahmi = {
  kind: 'PERSON',
  slug: 'hashim-ibn-said-al-sahmi',
  hasProfile: false,
  fields: {
  },
  titles: [],
  relations: [
    { type: 'SON', inverse: 'FATHER', to: 'said-ibn-saad-al-sahmi', claims: legacyUnreviewed },
  ],
} satisfies CatalogPersonFile;

export default hashimIbnSaidAlSahmi;
