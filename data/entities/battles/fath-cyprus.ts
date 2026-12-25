import names from '../battleNames.json';
import { legacyUnreviewed, type CatalogBattle } from '@/lib/catalog/types';

// Carried from the old seed when the rows of the people who fought here were
// retired. Its year comes from the Siyar; every value below is in use with its
// evidence owed.
const fathCyprus = {
  kind: 'BATTLE',
  slug: 'fath-cyprus',
  name: names['fath-cyprus'],
  place: { value: 'cyprus', claims: legacyUnreviewed },
  nameTransliterated: 'Conquest of Cyprus',
  fields: {
    engagement: { value: 'BATTLE', claims: legacyUnreviewed },
  },
  participants: [
    { person: 'uthman-ibn-affan', isMuslim: true, claims: legacyUnreviewed },
  ],
} satisfies CatalogBattle;

export default fathCyprus;
