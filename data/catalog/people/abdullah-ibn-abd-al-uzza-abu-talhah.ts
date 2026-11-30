import { legacyUnreviewed, type CatalogPersonFile } from '@/lib/catalog/types';

/**
 * Carried from neo4j/graphSeedData*.ts, whose node declaration is retired
 * with the rest. The catalog owns this subject's edges now, so they live
 * here or not at all. No batch has read this far into the nasab yet, so
 * every link stays on the legacy marker.
 */
const abdullahIbnAbdAlUzzaAbuTalhah = {
  kind: 'PERSON',
  slug: 'abdullah-ibn-abd-al-uzza-abu-talhah',
  hasProfile: false,
  fields: {
  },
  titles: [],
  relations: [
    { type: 'SON', inverse: 'FATHER', to: 'uthman-ibn-abd-al-dar', claims: legacyUnreviewed },
  ],
} satisfies CatalogPersonFile;

export default abdullahIbnAbdAlUzzaAbuTalhah;
