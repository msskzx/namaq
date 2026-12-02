import { legacyUnreviewed, type CatalogPersonFile } from '@/lib/catalog/types';

/**
 * Carried from the retired prisma/personSeedData14.ts entry. No
 * father's-father chain given on his own page.
 */
const ruwayfiIbnThabit = {
  kind: 'PERSON',
  slug: 'ruwayfi-ibn-thabit',
  hasProfile: true,
  fields: {
    fullName: {
      value: 'رويفع بن ثابت الأنصاري النجاري',
      claims: legacyUnreviewed,
    },
  },
  titles: [
    { title: 'companion', name: 'صحابي', nameTransliterated: 'Companion', claims: legacyUnreviewed },
  ],
  relations: [],
} satisfies CatalogPersonFile;

export default ruwayfiIbnThabit;
