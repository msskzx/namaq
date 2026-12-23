import names from '../battleNames.json';
import { legacyUnreviewed, type CatalogBattle } from '@/lib/catalog/types';

// Khalifah ibn Khayyat dates the battle outright, so the year is cited rather
// than carried the way the seeded battles' years are.
const qadisiyyah = {
  kind: 'BATTLE',
  slug: 'qadisiyyah',
  name: names['qadisiyyah'],
  place: { value: 'qadisiyyah', claims: legacyUnreviewed },
  nameTransliterated: 'Battle of al-Qadisiyyah',
  fields: {
    engagement: { value: 'BATTLE', claims: legacyUnreviewed },
    // Carried from the retired prisma/battleSeedData.ts entry, uncited.
  },
  participants: [
    // Carried from the old seed when these people left it; no batch places
    // them here yet.
    { person: 'umar-ibn-al-khattab', isMuslim: true, claims: legacyUnreviewed },
  ],
} satisfies CatalogBattle;

export default qadisiyyah;
