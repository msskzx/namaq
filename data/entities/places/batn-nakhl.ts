import type { CatalogPlace } from '@/lib/catalog/types';

const batnNakhl = {
  kind: 'PLACE',
  slug: 'batn-nakhl',
  name: 'بطن نخل',
  books: [
    { source: 'yaqut-buldan', volume: 1, page: 449, shamela: 444, text: 'قرية قريبة من المدينة على طريق البصرة' },
  ],
} satisfies CatalogPlace;

export default batnNakhl;
