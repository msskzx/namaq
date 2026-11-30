import type { CatalogPersonFile } from '@/lib/catalog/types';

/**
 * Carried from neo4j/graphSeedData*.ts, whose node declaration is retired
 * with the rest. Every relation touching him is already cited from the
 * other side; this restates the same evidence from his own file so his
 * node has an author too.
 */
const alHarithIbnAbiDirarAlMustaliqi = {
  kind: 'PERSON',
  slug: 'al-harith-ibn-abi-dirar-al-mustaliqi',
  hasProfile: false,
  fields: {
  },
  titles: [],
  relations: [
    { type: 'FATHER', inverse: 'DAUGHTER', to: 'juwayriyah-bint-al-harith', claims: ['juwayriyah-siyar39/father'] },
  ],
} satisfies CatalogPersonFile;

export default alHarithIbnAbiDirarAlMustaliqi;
