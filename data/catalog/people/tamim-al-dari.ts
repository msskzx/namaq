import { legacyUnreviewed, type CatalogPersonFile } from '@/lib/catalog/types';

/**
 * Carried from the retired prisma/personSeedData12.ts entry. No batch has
 * read this far into the nasab yet, so every value stays on the legacy
 * marker. Brothers Abu Hind al-Dari and Nu'aym al-Dari, both mentioned on
 * his own page, are not yet in this pipeline -- no relation modelled.
 */
const tamimAlDari = {
  kind: 'PERSON',
  slug: 'tamim-al-dari',
  hasProfile: true,
  fields: {
    fullName: {
      value: 'تميم بن أوس بن خارجة بن سود بن جذيمة اللخمي',
      claims: legacyUnreviewed,
    },
  },
  titles: [
    { title: 'companion', name: 'صحابي', nameTransliterated: 'Companion', claims: legacyUnreviewed },
  ],
  relations: [],
} satisfies CatalogPersonFile;

export default tamimAlDari;
