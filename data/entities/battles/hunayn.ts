import names from '../battleNames.json';
import { legacyUnreviewed, type CatalogBattle } from '@/lib/catalog/types';

// Carried from the old seed when its rows were retired. The year is now al-Dhahabi's
// sira's: the battle is told inside its chapter [ثم دخلت سنة ثمان من الهجرة:]
// (ADR 0024); the place is still owed its evidence.
const hunayn = {
  kind: 'BATTLE',
  slug: 'hunayn',
  name: names['hunayn'],
  place: { value: 'hunayn', claims: legacyUnreviewed },
  nameTransliterated: 'Battle of Hunayn',
  participants: [
    { person: 'abu-ubaydah-ibn-al-jarrah', isMuslim: true, claims: legacyUnreviewed },
    // Carried from the old seed when these people left it; no batch places
    // them here yet.
    { person: 'abu-bakr-as-siddiq', isMuslim: true, claims: legacyUnreviewed },
    { person: 'ali-ibn-abi-talib', isMuslim: true, claims: legacyUnreviewed },
    { person: 'umar-ibn-al-khattab', isMuslim: true, claims: legacyUnreviewed },
  ],
} satisfies CatalogBattle;

export default hunayn;
