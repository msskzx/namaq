import names from '../battleNames.json';
import { legacyUnreviewed, type CatalogBattle } from '@/lib/catalog/types';

// Carried from the old seed when the rows of the people who fought here were
// retired. Its year comes from the Siyar; every value below is in use with its
// evidence owed.
const nahrawan = {
  kind: 'BATTLE',
  slug: 'nahrawan',
  name: names['nahrawan'],
  // No place: Yaqut 5/325 names a whole district («بين بغداد وواسط من الجانب الشرقي»), no point in it.
  nameTransliterated: 'Battle of Nahrawan',
  fields: {
    engagement: { value: 'BATTLE', claims: legacyUnreviewed },
  },
  participants: [
    { person: 'ali-ibn-abi-talib', isMuslim: true, claims: legacyUnreviewed },
  ],
} satisfies CatalogBattle;

export default nahrawan;
