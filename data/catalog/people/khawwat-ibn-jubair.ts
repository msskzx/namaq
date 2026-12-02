import { legacyUnreviewed, type CatalogPersonFile } from '@/lib/catalog/types';

/**
 * Carried from the retired prisma/personSeedData11.ts entry. Brother of
 * Abdullah ibn Jubayr, who already declares the relation from his own side.
 */
const khawwatIbnJubair = {
  kind: 'PERSON',
  slug: 'khawwat-ibn-jubair',
  hasProfile: true,
  fields: {
    fullName: { value: 'خوات بن جبير بن النعمان بن أمية بن البرك الأنصاري الأوسي', claims: legacyUnreviewed },
  },
  titles: [
    { title: 'companion', name: 'صحابي', nameTransliterated: 'Companion', claims: legacyUnreviewed },
  ],
  relations: [],
} satisfies CatalogPersonFile;

export default khawwatIbnJubair;
