import { legacyUnreviewed, type CatalogPersonFile } from '@/lib/catalog/types';

/**
 * Carried from the retired prisma/personSeedData12.ts entry. No batch has
 * read this far into the nasab yet, so every value stays on the legacy
 * marker. No nasab beyond tribe given on his own page.
 */
const awfIbnMalikAlAshjai = {
  kind: 'PERSON',
  slug: 'awf-ibn-malik-al-ashjai',
  hasProfile: true,
  fields: {
    fullName: {
      value: 'عوف بن مالك الأشجعي الغطفاني',
      claims: legacyUnreviewed,
    },
  },
  titles: [
    { title: 'companion', name: 'صحابي', nameTransliterated: 'Companion', claims: legacyUnreviewed },
  ],
  relations: [],
} satisfies CatalogPersonFile;

export default awfIbnMalikAlAshjai;
