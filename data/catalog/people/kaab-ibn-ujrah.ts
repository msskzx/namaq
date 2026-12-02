import { legacyUnreviewed, type CatalogPersonFile } from '@/lib/catalog/types';

/**
 * Carried from the retired prisma/personSeedData14.ts entry. No batch has
 * read this far into the nasab yet, so every value stays on the legacy
 * marker. Sons Sad, Muhammad, Abd al-Malik, and Rabi, narrators from him,
 * are not yet in this pipeline.
 */
const kaabIbnUjrah = {
  kind: 'PERSON',
  slug: 'kaab-ibn-ujrah',
  hasProfile: true,
  fields: {
    fullName: {
      value: 'كعب بن عجرة الأنصاري السالمي',
      claims: legacyUnreviewed,
    },
  },
  titles: [
    { title: 'companion', name: 'صحابي', nameTransliterated: 'Companion', claims: legacyUnreviewed },
  ],
  relations: [],
} satisfies CatalogPersonFile;

export default kaabIbnUjrah;
