import names from '../battleNames.json';
import { legacyUnreviewed, type CatalogBattle } from '@/lib/catalog/types';

// Carried from the old seed when the rows of the people who fought here were
// retired. Its year comes from the Siyar; every value below is in use with its
// evidence owed.
const nahavand = {
  kind: 'BATTLE',
  slug: 'nahavand',
  name: names['nahavand'],
  place: { value: 'nahavand', claims: legacyUnreviewed },
  nameTransliterated: 'Battle of Nahavand',
  fields: {
    engagement: { value: 'BATTLE', claims: legacyUnreviewed },
  },
  participants: [
    { person: 'umar-ibn-al-khattab', isMuslim: true, claims: legacyUnreviewed },
  ],
} satisfies CatalogBattle;

export default nahavand;
