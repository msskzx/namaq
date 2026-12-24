import type { CatalogPlace } from '@/lib/catalog/types';

const alBayda = {
  kind: 'PLACE',
  slug: 'al-bayda',
  name: 'البيداء',
  books: [
    { source: 'yaqut-buldan', volume: 1, page: 523, shamela: 518, text: 'اسم لأرض ملساء بين مكة والمدينة، وهي إلى مكة أقرب، تعدّ من الشّرف أمام ذي الحليفة' },
  ],
} satisfies CatalogPlace;

export default alBayda;
