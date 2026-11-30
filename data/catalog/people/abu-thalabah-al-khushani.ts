import { legacyUnreviewed, type CatalogPersonFile } from '@/lib/catalog/types';

/**
 * Carried from the retired prisma/personSeedData13.ts entry. No nasab at
 * all given on his own page, so no fullName is recorded rather than
 * guessing.
 */
const abuThalabahAlKhushani = {
  kind: 'PERSON',
  slug: 'abu-thalabah-al-khushani',
  hasProfile: true,
  fields: {
  },
  titles: [
    { title: 'companion', name: 'صحابي', nameTransliterated: 'Companion', claims: legacyUnreviewed },
  ],
  relations: [],
} satisfies CatalogPersonFile;

export default abuThalabahAlKhushani;
