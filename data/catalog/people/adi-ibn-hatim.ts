import { legacyUnreviewed, type CatalogPersonFile } from '@/lib/catalog/types';

/**
 * Carried from the retired prisma/personSeedData15.ts entry. Son of Hatim
 * al-Tai, the pre-Islamic Arab paragon of generosity -- not modelled as a
 * separate node.
 */
const adiIbnHatim = {
  kind: 'PERSON',
  slug: 'adi-ibn-hatim',
  hasProfile: true,
  fields: {
    fullName: {
      value: 'عدي بن حاتم بن عبد الله بن سعد بن الحشرج بن امرئ القيس بن عدي الطائي',
      claims: legacyUnreviewed,
    },
  },
  titles: [
    { title: 'companion', name: 'صحابي', nameTransliterated: 'Companion', claims: legacyUnreviewed },
  ],
  relations: [],
} satisfies CatalogPersonFile;

export default adiIbnHatim;
