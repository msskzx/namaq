import { legacyUnreviewed, type CatalogPersonFile } from '@/lib/catalog/types';

/**
 * Carried from the retired prisma/personSeedData.ts entry, uncited. His
 * FATHER edge (prophet-muhammad.ts) is already declared from the other side.
 */
const alQasimIbnMuhammad = {
  kind: 'PERSON',
  slug: 'al-qasim-ibn-muhammad',
  hasProfile: true,
  fields: {
    fullName: { value: 'القاسم بن محمد بن عبد الله الهاشمي القرشي', claims: legacyUnreviewed },
  },
  virtues: [{ value: 'أول أبناء النبي، توفي صغيراً.', claims: legacyUnreviewed }],

  titles: [],
  relations: [],
} satisfies CatalogPersonFile;

export default alQasimIbnMuhammad;
