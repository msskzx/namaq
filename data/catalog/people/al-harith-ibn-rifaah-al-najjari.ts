import { legacyUnreviewed, type CatalogPersonFile } from '@/lib/catalog/types';

/**
 * Carried from neo4j/graphSeedData*.ts, whose node declaration is retired
 * with the rest. Every relation touching him is already cited from the
 * other side; this restates the same evidence from his own file so his
 * node has an author too.
 */
const alHarithIbnRifaahAlNajjari = {
  kind: 'PERSON',
  slug: 'al-harith-ibn-rifaah-al-najjari',
  hasProfile: false,
  fields: {
  },
  titles: [],
  relations: [
    { type: 'FATHER', inverse: 'SON', to: 'awf-ibn-afra', claims: legacyUnreviewed },
    { type: 'FATHER', inverse: 'SON', to: 'muadh-ibn-al-harith', claims: legacyUnreviewed },
    { type: 'FATHER', inverse: 'SON', to: 'muawwidh-ibn-afra', claims: legacyUnreviewed },
  ],
} satisfies CatalogPersonFile;

export default alHarithIbnRifaahAlNajjari;
