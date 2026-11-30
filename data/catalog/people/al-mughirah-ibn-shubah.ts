import { legacyUnreviewed, type CatalogPersonFile } from '@/lib/catalog/types';

/**
 * Carried from the retired prisma/personSeedData14.ts entry. No batch has
 * read this far into the nasab yet, so every value stays on the legacy
 * marker.
 */
const alMughirahIbnShubah = {
  kind: 'PERSON',
  slug: 'al-mughirah-ibn-shubah',
  hasProfile: true,
  fields: {
    fullName: {
      value: 'المغيرة بن شعبة بن أبي عامر بن مسعود بن معتب الثقفي',
      claims: legacyUnreviewed,
    },
  },
  titles: [
    { title: 'companion', name: 'صحابي', nameTransliterated: 'Companion', claims: legacyUnreviewed },
  ],
  relations: [],
} satisfies CatalogPersonFile;

export default alMughirahIbnShubah;
