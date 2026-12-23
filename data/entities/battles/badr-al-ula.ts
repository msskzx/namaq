import names from '../battleNames.json';
import type { CatalogBattle } from '@/lib/catalog/types';

// Jumada al-Akhirah of year two, in pursuit of Kurz ibn Jabir after he raided
// Medina. Distinct from badr, which is بدر الكبرى three months later.
const badrAlUla = {
  kind: 'BATTLE',
  slug: 'badr-al-ula',
  name: names['badr-al-ula'],
  // No place: no book pins it (al-Biladi p. 158: «لا يعرف اليوم موضع باسم سفوان»).
  nameTransliterated: 'The First Badr',
  fields: {
    engagement: { value: 'GHAZWAH', claims: ['sira/badr-ula'] },
  },
  participants: [],
} satisfies CatalogBattle;

export default badrAlUla;
