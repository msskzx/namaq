import names from '../battleNames.json';
import type { CatalogBattle } from '@/lib/catalog/types';

// Safar of year two, the first he led in person. No fighting: he made a pact
// with Banu Damrah and turned back.
const ghazwahAlAbwa = {
  kind: 'BATTLE',
  slug: 'ghazwah-al-abwa',
  name: names['ghazwah-al-abwa'],
  nameTransliterated: 'The Expedition of al-Abwa',
  participants: [],
} satisfies CatalogBattle;

export default ghazwahAlAbwa;
