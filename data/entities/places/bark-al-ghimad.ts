import type { CatalogPlace } from '@/lib/catalog/types';

const barkAlGhimad = {
  kind: 'PLACE',
  slug: 'bark-al-ghimad',
  name: 'برك الغماد',
  books: [
    { source: 'yaqut-buldan', volume: 1, page: 399, shamela: 394, text: 'وهو موضع وراء مكة بخمس ليال مما يلي البحر، وقيل: بلد باليمن' },
  ],
} satisfies CatalogPlace;

export default barkAlGhimad;
