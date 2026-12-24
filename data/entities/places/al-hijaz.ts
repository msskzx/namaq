import type { CatalogPlace } from '@/lib/catalog/types';

const alHijaz = {
  kind: 'PLACE',
  slug: 'al-hijaz',
  name: 'الحجاز',
  books: [
    { source: 'yaqut-buldan', volume: 2, page: 218, shamela: 749, text: 'جبل ممتدّ حالّ بين الغور غور تهامة ونجد' },
  ],
} satisfies CatalogPlace;

export default alHijaz;
