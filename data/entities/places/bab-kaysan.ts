import type { CatalogPlace } from '@/lib/catalog/types';

const babKaysan = {
  kind: 'PLACE',
  slug: 'bab-kaysan',
  name: 'باب كيسان',
  books: [
    { source: 'ibn-asakir-dimashq', volume: 2, page: 407, shamela: 863, text: 'الباب الذي يليه من القبلة بشرق يعرف بباب كيسان ينسب إلى كيسان مولى معاوية' },
  ],
} satisfies CatalogPlace;

export default babKaysan;
