import names from '../battleNames.json';
import type { CatalogBattle } from '@/lib/catalog/types';

// Rabi al-Awwal of year two. ولم يلق حربا, which is why a سرية and a غزوة
// both need recording: neither is defined by whether fighting happened.
const ghazwahBuwat = {
  kind: 'BATTLE',
  slug: 'ghazwah-buwat',
  name: names['ghazwah-buwat'],
  nameTransliterated: 'The Expedition of Buwat',
  fields: {
    engagement: { value: 'GHAZWAH', claims: ['sira/buwat'] },
  },
  participants: [],
} satisfies CatalogBattle;

export default ghazwahBuwat;
