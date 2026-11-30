import { legacyUnreviewed, type CatalogPersonFile } from '@/lib/catalog/types';

/**
 * Carried from neo4j/graphSeedData*.ts, whose node declaration is retired
 * with the rest. The catalog owns this subject's edges now, so they live
 * here or not at all. No batch has read this far into the nasab yet, so
 * every link stays on the legacy marker.
 */
const abdAwfIbnAbd = {
  kind: 'PERSON',
  slug: 'abd-awf-ibn-abd',
  hasProfile: false,
  fields: {
  },
  titles: [],
  relations: [
    { type: 'SON', inverse: 'FATHER', to: 'abd-ibn-al-harith-ibn-zuhrah', claims: legacyUnreviewed },
  ],
} satisfies CatalogPersonFile;

export default abdAwfIbnAbd;
