import names from '../battleNames.json';
import { legacyUnreviewed, type CatalogBattle } from '@/lib/catalog/types';

// Carried, not cited. His entry has him settle at al-Mada'in after Qadisiyyah
// and lead at Jalula, but it never narrates this conquest, so the participation
// the retired seed row held keeps the legacy marker.
const fathCtesiphon = {
  kind: 'BATTLE',
  slug: 'fath-ctesiphon',
  name: names['fath-ctesiphon'],
  place: { value: 'ctesiphon', claims: legacyUnreviewed },
  nameTransliterated: 'Conquest of Ctesiphon',
  fields: {
    engagement: { value: 'BATTLE', claims: legacyUnreviewed },
    // Carried from the retired prisma/battleSeedData.ts entry, uncited.
    hijriYear: { value: 16, claims: legacyUnreviewed },
  },
  participants: [
    // Carried from the old seed when these people left it; no batch places
    // them here yet.
    { person: 'umar-ibn-al-khattab', isMuslim: true, claims: legacyUnreviewed },
    { person: 'saad-ibn-abi-waqqas', isMuslim: true, claims: legacyUnreviewed },
  ],
} satisfies CatalogBattle;

export default fathCtesiphon;
