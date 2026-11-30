import { legacyUnreviewed, type CatalogPersonFile } from '@/lib/catalog/types';

/**
 * Carried from the retired prisma/personSeedData13.ts entry. No batch has
 * read this far into the nasab yet, so every value stays on the legacy
 * marker. Son Abd al-Rahman, a narrator from him, is not yet in this
 * pipeline.
 */
const saidIbnYarbuAlQurashi = {
  kind: 'PERSON',
  slug: 'said-ibn-yarbu-al-qurashi',
  hasProfile: true,
  fields: {
    fullName: {
      value: 'سعيد بن يربوع القرشي المخزومي',
      claims: legacyUnreviewed,
    },
  },
  titles: [
    { title: 'companion', name: 'صحابي', nameTransliterated: 'Companion', claims: legacyUnreviewed },
  ],
  relations: [],
} satisfies CatalogPersonFile;

export default saidIbnYarbuAlQurashi;
