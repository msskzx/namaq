import { legacyUnreviewed, type CatalogPersonFile } from '@/lib/catalog/types';

/**
 * Carried from the retired prisma/personSeedData14.ts entry. His own page
 * lists five further candidate names besides the one used here ("per the
 * correct view"). Son al-Mughirah and granddaughter Muniyah bint Ubayd,
 * narrators from him, are not yet in this pipeline.
 */
const abuBarzahAlAslami = {
  kind: 'PERSON',
  slug: 'abu-barzah-al-aslami',
  hasProfile: true,
  fields: {
    fullName: {
      value: 'نضلة بن عبيد الأسلمي',
      claims: legacyUnreviewed,
    },
  },
  titles: [
    { title: 'companion', name: 'صحابي', nameTransliterated: 'Companion', claims: legacyUnreviewed },
  ],
  relations: [],
} satisfies CatalogPersonFile;

export default abuBarzahAlAslami;
