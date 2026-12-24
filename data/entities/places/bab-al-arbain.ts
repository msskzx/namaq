import type { CatalogPlace } from '@/lib/catalog/types';

const babAlArbain = {
  kind: 'PLACE',
  slug: 'bab-al-arbain',
  name: 'باب الأربعين',
  books: [
    { source: 'yaqut-buldan', volume: 2, page: 286, shamela: 817, text: 'ولها في أيامنا هذه سبعة أبواب: باب الأربعين' },
  ],
} satisfies CatalogPlace;

export default babAlArbain;
