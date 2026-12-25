import names from '../battleNames.json';
import { legacyUnreviewed, type CatalogBattle } from '@/lib/catalog/types';

// Carried from the old seed when the rows of the people who fought here were
// retired. Its year comes from the Siyar; every value below is in use with its
// evidence owed.
const zatAsSawari = {
  kind: 'BATTLE',
  slug: 'zat-as-sawari',
  name: names['zat-as-sawari'],
  nameTransliterated: 'Battle of the Masts',
  fields: {
    engagement: { value: 'BATTLE', claims: legacyUnreviewed },
  },
  participants: [
    { person: 'uthman-ibn-affan', isMuslim: true, claims: legacyUnreviewed },
  ],
} satisfies CatalogBattle;

export default zatAsSawari;
