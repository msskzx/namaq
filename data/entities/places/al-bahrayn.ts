import type { CatalogPlace } from '@/lib/catalog/types';

const alBahrayn = {
  kind: 'PLACE',
  slug: 'al-bahrayn',
  name: 'البحرين',
  books: [
    { source: 'yaqut-buldan', volume: 1, page: 347, shamela: 342, text: 'وهو اسم جامع لبلاد على ساحل بحر الهند بين البصرة وعمان' },
  ],
} satisfies CatalogPlace;

export default alBahrayn;
