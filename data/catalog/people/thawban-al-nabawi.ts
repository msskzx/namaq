import { legacyUnreviewed, type CatalogPersonFile } from '@/lib/catalog/types';

/**
 * Carried from the retired prisma/personSeedData14.ts entry. Freed
 * slave/client of the Prophet, bought and freed by him. Father's name
 * disputed (Jahdar or Bajdad, per his own page) -- the first is used.
 */
const thawbanAlNabawi = {
  kind: 'PERSON',
  slug: 'thawban-al-nabawi',
  hasProfile: true,
  fields: {
    fullName: {
      value: 'ثوبان بن جحدر',
      claims: legacyUnreviewed,
    },
  },
  titles: [
    { title: 'companion', name: 'صحابي', nameTransliterated: 'Companion', claims: legacyUnreviewed },
  ],
  relations: [],
} satisfies CatalogPersonFile;

export default thawbanAlNabawi;
