import type { CatalogPlace } from '@/lib/catalog/types';

const hira = {
  kind: 'PLACE',
  slug: 'hira',
  name: 'حراء',
  books: [
    { source: 'yaqut-buldan', volume: 2, page: 233, shamela: 764, text: 'جبل من جبال مكة على ثلاثة أميال' },
  ],
} satisfies CatalogPlace;

export default hira;
