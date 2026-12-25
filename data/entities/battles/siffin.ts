import names from '../battleNames.json';
import { legacyUnreviewed, type CatalogBattle } from '@/lib/catalog/types';

// Carried from the old seed when the rows of the people who fought here were
// retired. Its year comes from the Siyar; every value below is in use with its
// evidence owed.
const siffin = {
  kind: 'BATTLE',
  slug: 'siffin',
  name: names['siffin'],
  place: { value: 'siffin', claims: legacyUnreviewed },
  nameTransliterated: 'Battle of Siffin',
  fields: {
    engagement: { value: 'BATTLE', claims: legacyUnreviewed },
  },
  participants: [
    { person: 'ali-ibn-abi-talib', isMuslim: true, claims: legacyUnreviewed },
  ],
} satisfies CatalogBattle;

export default siffin;
