import { legacyUnreviewed, type CatalogPersonFile } from '@/lib/catalog/types';

/**
 * Carried from the retired prisma/personSeedData12.ts entry. No batch has
 * read this far into the nasab yet, so every value stays on the legacy
 * marker.
 */
const imranIbnHusain = {
  kind: 'PERSON',
  slug: 'imran-ibn-husain',
  hasProfile: true,
  fields: {
    fullName: {
      value: 'عمران بن حصين بن عبيد بن خلف الخزاعي',
      claims: legacyUnreviewed,
    },
  },
  titles: [
    { title: 'companion', name: 'صحابي', nameTransliterated: 'Companion', claims: legacyUnreviewed },
  ],
  relations: [],
} satisfies CatalogPersonFile;

export default imranIbnHusain;
