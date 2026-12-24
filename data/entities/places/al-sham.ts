import type { CatalogPlace } from '@/lib/catalog/types';

const alSham = {
  kind: 'PLACE',
  slug: 'al-sham',
  name: 'الشام',
  books: [
    { source: 'yaqut-buldan', volume: 3, page: 312, shamela: 1386, text: 'وأمّا حدّها فمن الفرات إلى العريش المتاخم للدّيار المصريّة' },
  ],
} satisfies CatalogPlace;

export default alSham;
