import type { CatalogPlace } from '@/lib/catalog/types';

const alSarah = {
  kind: 'PLACE',
  slug: 'al-sarah',
  name: 'السراة',
  books: [
    { source: 'yaqut-buldan', volume: 3, page: 205, shamela: 1279, text: 'جبال متصلة على شقّ واحد من أقصى اليمن إلى الشام' },
  ],
} satisfies CatalogPlace;

export default alSarah;
