import type { CatalogPlace } from '@/lib/catalog/types';

const alJuhfah = {
  kind: 'PLACE',
  slug: 'al-juhfah',
  name: 'الجحفة',
  books: [
    { source: 'yaqut-buldan', volume: 2, page: 111, shamela: 642, text: 'كانت قرية كبيرة ذات منبر على طريق المدينة من مكة على أربع مراحل' },
  ],
} satisfies CatalogPlace;

export default alJuhfah;
