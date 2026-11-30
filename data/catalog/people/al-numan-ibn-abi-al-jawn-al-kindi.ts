import { legacyUnreviewed, type CatalogPersonFile } from '@/lib/catalog/types';

/**
 * Carried from neo4j/graphSeedData*.ts, whose node declaration is retired
 * with the rest. Every relation touching him is already cited from the
 * other side; this restates the same evidence from his own file so his
 * node has an author too.
 */
const alNumanIbnAbiAlJawnAlKindi = {
  kind: 'PERSON',
  slug: 'al-numan-ibn-abi-al-jawn-al-kindi',
  hasProfile: false,
  fields: {
  },
  titles: [],
  relations: [
    { type: 'FATHER', inverse: 'DAUGHTER', to: 'asma-bint-al-numan-al-kindiyyah', claims: legacyUnreviewed },
  ],
} satisfies CatalogPersonFile;

export default alNumanIbnAbiAlJawnAlKindi;
