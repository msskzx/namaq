import names from '../battleNames.json';
import type { CatalogBattle } from '@/lib/catalog/types';

// Thirty riders against Abu Jahl. Majdi ibn Amr al-Juhani, allied to both
// sides, stepped between them and no fighting followed.
//
// Chapter three places his banner in Ramadan of year one instead and calls it
// أول لواء عقد في الإسلام. That is hamzah/sariyyah-year-alt, DISPUTED.
const sariyyahHamzah = {
  kind: 'BATTLE',
  slug: 'sariyyah-hamzah',
  name: names['sariyyah-hamzah'],
  nameTransliterated: 'The Expedition of Hamzah to Sif al-Bahr',
  fields: {
    engagement: { value: 'SARIYYAH', claims: ['hamzah/sariyyah'] },
  },
  participants: [],
} satisfies CatalogBattle;

export default sariyyahHamzah;
