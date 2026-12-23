import names from '../battleNames.json';
import { legacyUnreviewed, type CatalogBattle } from '@/lib/catalog/types';

const jamal = {
  kind: 'BATTLE',
  slug: 'jamal',
  name: names['jamal'],
  place: { value: 'old-basra', claims: legacyUnreviewed },
  nameTransliterated: 'Battle of the Camel',
  // The entry dates the killing, not the battle: he was killed at Jamal and
  // his killing was in 36, so the battle was. Same move as plague-of-amwas,
  // which takes its year from the death it killed him in. A later entry may
  // date the battle outright -- al-Zubayr died there too -- and would then
  // cite it directly instead of through him.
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
