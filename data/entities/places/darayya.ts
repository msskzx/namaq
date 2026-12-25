import type { CatalogPlace } from '@/lib/catalog/types';

const darayya = {
  kind: 'PLACE',
  slug: 'darayya',
  name: 'داريا',
  at: [36.23256, 33.45835],
  books: [
    { source: 'yaqut-buldan', volume: 2, page: 431, shamela: 961, text: 'قرية كبيرة مشهورة من قرى دمشق بالغوطة' },
  ],
  geonames: [170892],
} satisfies CatalogPlace;

export default darayya;
