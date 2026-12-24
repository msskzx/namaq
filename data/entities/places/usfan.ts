import type { CatalogPlace } from '@/lib/catalog/types';

const usfan = {
  kind: 'PLACE',
  slug: 'usfan',
  name: 'عسفان',
  books: [
    { source: 'yaqut-buldan', volume: 4, page: 122, shamela: 1659, text: 'عسفان على مرحلتين من مكة على طريق المدينة' },
  ],
} satisfies CatalogPlace;

export default usfan;
