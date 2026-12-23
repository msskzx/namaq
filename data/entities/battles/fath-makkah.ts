import names from '../battleNames.json';
import { legacyUnreviewed, type CatalogBattle } from '@/lib/catalog/types';

// The entry places him here. The year is al-Dhahabi's sira's: the conquest is told
// inside its chapter [ثم دخلت سنة ثمان من الهجرة:] (ADR 0024).
const fathMakkah = {
  kind: 'BATTLE',
  slug: 'fath-makkah',
  name: names['fath-makkah'],
  place: { value: 'makkah', claims: legacyUnreviewed },
  nameTransliterated: 'Conquest of Mecca',
  fields: {
    engagement: { value: 'GHAZWAH', claims: legacyUnreviewed },
    // Carried from the retired prisma/battleSeedData.ts entry, uncited.
  },
  participants: [
    // Carried from the old seed when these people left it; no batch places
    // them here yet.
    { person: 'abu-bakr-as-siddiq', isMuslim: true, claims: legacyUnreviewed },
    { person: 'ali-ibn-abi-talib', isMuslim: true, claims: legacyUnreviewed },
    { person: 'prophet-muhammad', isMuslim: true, claims: legacyUnreviewed },
    { person: 'umar-ibn-al-khattab', isMuslim: true, claims: legacyUnreviewed },
    { person: 'uthman-ibn-affan', isMuslim: true, claims: legacyUnreviewed },
  ],
} satisfies CatalogBattle;

export default fathMakkah;
