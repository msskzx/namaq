import names from '../battleNames.json';
import type { CatalogBattle } from '@/lib/catalog/types';

// Sixty riders to Thaniyyat al-Murrah. No fighting, but Sad ibn Abi Waqqas
// loosed an arrow here, أول سهم رمي في سبيل الله.
const sariyyahUbaydah = {
  kind: 'BATTLE',
  slug: 'sariyyah-ubaydah',
  name: names['sariyyah-ubaydah'],
  nameTransliterated: 'The Expedition of Ubaydah ibn al-Harith',
  fields: {
    engagement: { value: 'SARIYYAH', claims: ['ubaydah/sariyyah'] },
  },
  participants: [],
} satisfies CatalogBattle;

export default sariyyahUbaydah;
