import type { CatalogPlace } from '@/lib/catalog/types';

const mina = {
  kind: 'PLACE',
  slug: 'mina',
  name: 'منى',
  books: [
    { source: 'yaqut-buldan', volume: 5, page: 198, shamela: 2231, text: 'في درج الوادي الذي ينزله الحاجّ ويرمي فيه الجمار من الحرم' },
  ],
} satisfies CatalogPlace;

export default mina;
