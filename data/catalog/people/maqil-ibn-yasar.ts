import { legacyUnreviewed, type CatalogPersonFile } from '@/lib/catalog/types';

/**
 * Carried from the retired prisma/personSeedData13.ts entry. No
 * father's-father chain given on his own page.
 */
const maqilIbnYasar = {
  kind: 'PERSON',
  slug: 'maqil-ibn-yasar',
  hasProfile: true,
  fields: {
    fullName: {
      value: 'معقل بن يسار المزني',
      claims: legacyUnreviewed,
    },
  },
  titles: [
    { title: 'companion', name: 'صحابي', nameTransliterated: 'Companion', claims: legacyUnreviewed },
  ],
  relations: [],
} satisfies CatalogPersonFile;

export default maqilIbnYasar;
