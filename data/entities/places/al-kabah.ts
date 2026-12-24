import type { CatalogPlace } from '@/lib/catalog/types';

const alKabah = {
  kind: 'PLACE',
  slug: 'al-kabah',
  name: 'الكعبة',
  books: [
    { source: 'yaqut-buldan', volume: 4, page: 463, shamela: 2000, text: 'بيت الله الحرام' },
  ],
} satisfies CatalogPlace;

export default alKabah;
