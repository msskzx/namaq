import type { CatalogPlace } from '@/lib/catalog/types';

const aleppo = {
  kind: 'PLACE',
  slug: 'aleppo',
  name: 'حلب',
  books: [
    { source: 'yaqut-buldan', volume: 2, page: 282, shamela: 813, text: 'مدينة عظيمة واسعة كثيرة الخيرات طيبة الهواء صحيحة الأديم والماء، وهي قصبة جند قنّسرين' },
  ],
} satisfies CatalogPlace;

export default aleppo;
