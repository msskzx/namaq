import names from '../battleNames.json';
import type { CatalogBattle } from '@/lib/catalog/types';

/**
 * The morning after Uhud, and open only to those who had fought there. The
 * year comes from the chapter heading سنة ثلاث, the same heading that dates
 * Uhud itself; the section places this one at صبيحة وقعة أحد.
 *
 * Aishah names her father and al-Zubayr among the seventy who went out. Nobody
 * carries a status: لم يلقوا عدوا.
 */
const ghazwahHamraAlAsad = {
  kind: 'BATTLE',
  slug: 'ghazwah-hamra-al-asad',
  name: names['ghazwah-hamra-al-asad'],
  nameTransliterated: 'The Expedition of Hamra al-Asad',
  fields: {
    engagement: { value: 'GHAZWAH', claims: ['sira/hamra-al-asad'] },
  },
  participants: [],
} satisfies CatalogBattle;

export default ghazwahHamraAlAsad;
