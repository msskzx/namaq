import type { CatalogPersonFile } from '@/lib/catalog/types';

/**
 * Named only in prophet-muhammad.ts's nasab chain (see
 * data/history/batches/prophet-muhammad-sira/batch.json, claim
 * prophet/lineage): al-Dhahabi's one sentence names the whole chain to
 * Adnan, nothing more, so this stays graph-only.
 */
const hashimIbnAbdManaf = {
  kind: 'PERSON',
  slug: 'hashim-ibn-abd-manaf',
  hasProfile: false,
  fields: {
  },
  titles: [],
  relations: [
    { type: 'SON', inverse: 'FATHER', to: 'abd-manaf-ibn-qusay', claims: ['prophet/lineage'] },
  ],
} satisfies CatalogPersonFile;

export default hashimIbnAbdManaf;
