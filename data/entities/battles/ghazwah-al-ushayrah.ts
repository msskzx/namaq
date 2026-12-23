import names from '../battleNames.json';
import type { CatalogBattle } from '@/lib/catalog/types';

// Jumada al-Ula of year two, and where Ali got the kunya أبو تراب: he and
// Ammar fell asleep in the dust watching Banu Mudlij work their spring.
const ghazwahAlUshayrah = {
  kind: 'BATTLE',
  slug: 'ghazwah-al-ushayrah',
  name: names['ghazwah-al-ushayrah'],
  nameTransliterated: 'The Expedition of al-Ushayrah',
  fields: {
    engagement: { value: 'GHAZWAH', claims: ['sira/ushayrah'] },
  },
  participants: [],
} satisfies CatalogBattle;

export default ghazwahAlUshayrah;
