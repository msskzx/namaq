import { legacyUnreviewed, type CatalogPersonFile } from '@/lib/catalog/types';

// docs/adr/0024-read-the-text-and-stop-where-it-is-unclear.md
const atikahBintZayd = {
  kind: 'PERSON',
  slug: 'atikah-bint-zayd',
  hasProfile: true,
  fields: {
  },
  titles: [],
  relations: [
    { type: 'DAUGHTER', inverse: 'FATHER', to: 'zayd-ibn-amr-ibn-nufayl', claims: legacyUnreviewed },
  ],
} satisfies CatalogPersonFile;

export default atikahBintZayd;
