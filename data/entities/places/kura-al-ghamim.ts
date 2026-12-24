import type { CatalogPlace } from '@/lib/catalog/types';

const kuraAlGhamim = {
  kind: 'PLACE',
  slug: 'kura-al-ghamim',
  name: 'كراع الغميم',
  books: [
    { source: 'yaqut-buldan', volume: 4, page: 443, shamela: 1980, text: 'موضع بناحية الحجاز بين مكة والمدينة وهو واد أمام عسفان بثمانية أميال' },
  ],
} satisfies CatalogPlace;

export default kuraAlGhamim;
