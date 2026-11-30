import { legacyUnreviewed, type CatalogPersonFile } from '@/lib/catalog/types';

/**
 * Carried from the retired prisma/personSeedData.ts entry, uncited. His
 * FATHER edge (prophet-muhammad.ts) is already declared from the other side.
 */
const abdullahIbnMuhammad = {
  kind: 'PERSON',
  slug: 'abdullah-ibn-muhammad',
  hasProfile: true,
  fields: {
    fullName: {
      value: 'عبد الله بن محمد بن عبد الله الهاشمي القرشي (الطيب الطاهر)',
      claims: legacyUnreviewed,
    },
  },
  virtues: [{ value: 'ابن النبي، توفي صغيراً، لقب بالطيب والطاهر.', claims: legacyUnreviewed }],

  titles: [],
  relations: [],
} satisfies CatalogPersonFile;

export default abdullahIbnMuhammad;
