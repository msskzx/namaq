import { legacyUnreviewed, type CatalogPersonFile } from '@/lib/catalog/types';

/**
 * Carried from neo4j/graphSeedData*.ts, whose node declaration is retired
 * with the rest. The catalog owns this subject's edges now, so they live
 * here or not at all. No batch has read this far into the nasab yet, so
 * every link stays on the legacy marker.
 */
const sinanIbnMalikAlNamri = {
  kind: 'PERSON',
  slug: 'sinan-ibn-malik-al-namri',
  hasProfile: false,
  fields: {
  },
  titles: [],
  relations: [
    { type: 'SON', inverse: 'FATHER', to: 'malik-ibn-abd-amr-al-namri', claims: legacyUnreviewed },
    // Stated from the other side by his son's Siyar entry
    // (suhaib-ibn-sinan-siyar4/father); restated here so the node carries
    // the tie, with its evidence owed like the rest.
    { type: 'FATHER', inverse: 'SON', to: 'suhaib-ibn-sinan', claims: legacyUnreviewed },
  ],
} satisfies CatalogPersonFile;

export default sinanIbnMalikAlNamri;
