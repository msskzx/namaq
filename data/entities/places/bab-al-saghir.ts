import type { CatalogPlace } from '@/lib/catalog/types';

const babAlSaghir = {
  kind: 'PLACE',
  slug: 'bab-al-saghir',
  name: 'باب الصغير',
  books: [
    { source: 'ibn-asakir-dimashq', volume: 2, page: 407, shamela: 863, text: 'الباب القبلي المعروف بالباب الصغير سمي بذلك لأنه كان أصغر أبوابها حين بنيت' },
  ],
} satisfies CatalogPlace;

export default babAlSaghir;
