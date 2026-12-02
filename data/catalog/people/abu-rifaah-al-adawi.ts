import { legacyUnreviewed, type CatalogPersonFile } from '@/lib/catalog/types';

/**
 * Carried from the retired prisma/personSeedData14.ts entry. His own page
 * gives an alternate identity per Khalifah ("Abdullah ibn al-Harith, of
 * Banu Adi al-Rabab") -- the header name is used here.
 */
const abuRifaahAlAdawi = {
  kind: 'PERSON',
  slug: 'abu-rifaah-al-adawi',
  hasProfile: true,
  fields: {
    fullName: {
      value: 'تميم بن أسيد بن عدي بن عبد مناة بن أد بن طابخة المضري',
      claims: legacyUnreviewed,
    },
  },
  titles: [
    { title: 'companion', name: 'صحابي', nameTransliterated: 'Companion', claims: legacyUnreviewed },
  ],
  relations: [],
} satisfies CatalogPersonFile;

export default abuRifaahAlAdawi;
