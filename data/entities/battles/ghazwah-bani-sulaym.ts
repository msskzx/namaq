import names from '../battleNames.json';
import type { CatalogBattle } from '@/lib/catalog/types';

// Seven days after returning from Badr. He reached al-Kudr, waited three days
// and met no one.
const ghazwahBaniSulaym = {
  kind: 'BATTLE',
  slug: 'ghazwah-bani-sulaym',
  name: names['ghazwah-bani-sulaym'],
  nameTransliterated: 'The Expedition against Banu Sulaym',
  fields: {
    engagement: { value: 'GHAZWAH', claims: ['sira/bani-sulaym'] },
  },
  participants: [],
} satisfies CatalogBattle;

export default ghazwahBaniSulaym;
