import names from '../battleNames.json';
import { legacyUnreviewed, type CatalogBattle } from '@/lib/catalog/types';

const jamal = {
  kind: 'BATTLE',
  slug: 'jamal',
  name: names['jamal'],
  place: { value: 'old-basra', claims: legacyUnreviewed },
  nameTransliterated: 'Battle of the Camel',
  fields: {
    engagement: { value: 'BATTLE', claims: legacyUnreviewed },
    hijriYear: { value: 36, claims: ['talhah/death-year', 'talhah/jamal'] },
    // Carried from the retired prisma/battleSeedData.ts entry, uncited.
  },
  participants: [
    // Carried from the old seed when these people left it; no batch places
    // them here yet.
    { person: 'ali-ibn-abi-talib', isMuslim: true, claims: legacyUnreviewed },
    { person: 'aisha-bint-abi-bakr', isMuslim: true, claims: legacyUnreviewed },
  ],
} satisfies CatalogBattle;

export default jamal;
