import { legacyUnreviewed, type CatalogPersonFile } from '@/lib/catalog/types';

/**
 * Carried from neo4j/graphSeedData2.ts, whose node declaration is retired
 * with the rest. The catalog owns this subject's edges now, so they live
 * here or not at all. No batch has read this far into the nasab yet, so the
 * link to the next ancestor stays on the legacy marker.
 */
const abdShamsIbnAbdManaf = {
  kind: 'PERSON',
  slug: 'abd-shams-ibn-abd-manaf',
  hasProfile: false,
  fields: {
  },
  titles: [],
  relations: [
    { type: 'SON', inverse: 'FATHER', to: 'abd-manaf-ibn-qusay', claims: legacyUnreviewed },
  ],
} satisfies CatalogPersonFile;

export default abdShamsIbnAbdManaf;
