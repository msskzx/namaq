import names from '../battleNames.json';
import type { CatalogBattle } from '@/lib/catalog/types';

// Eight Muhajirun as far as al-Khuwwar, then back. al-Waqidi places a banner
// for him in Dhu al-Qadah of year one as well.
const sariyyahSaadIbnAbiWaqqas = {
  kind: 'BATTLE',
  slug: 'sariyyah-saad-ibn-abi-waqqas',
  name: names['sariyyah-saad-ibn-abi-waqqas'],
  nameTransliterated: 'The Expedition of Sad ibn Abi Waqqas',
  fields: {
    engagement: { value: 'SARIYYAH', claims: ['saad/sariyyah'] },
  },
  participants: [],
} satisfies CatalogBattle;

export default sariyyahSaadIbnAbiWaqqas;
