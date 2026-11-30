import { legacyUnreviewed, type CatalogPersonFile } from '@/lib/catalog/types';

/**
 * Carried from neo4j/graphSeedData*.ts, whose node declaration is retired
 * with the rest. The catalog owns this subject's edges now, so they live
 * here or not at all. No batch has read this far into the nasab yet, so
 * every link stays on the legacy marker.
 */
const abdullahIbnHudhafah = {
  kind: 'PERSON',
  slug: 'abdullah-ibn-hudhafah',
  hasProfile: true,
  fields: {
    fullName: { value: 'عبد الله بن حذافة بن قيس بن عدي السهمي القرشي', claims: legacyUnreviewed },
  },
  titles: [
    { title: 'companion', name: 'صحابي', nameTransliterated: 'Companion', claims: legacyUnreviewed },
  ],
  relations: [
    { type: 'SON', inverse: 'FATHER', to: 'hudhafah-ibn-qais-al-sahmi', claims: legacyUnreviewed },
  ],
} satisfies CatalogPersonFile;

export default abdullahIbnHudhafah;
