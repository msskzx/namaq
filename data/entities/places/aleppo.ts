import type { CatalogPlace } from '@/lib/catalog/types';

const aleppo = {
  kind: 'PLACE',
  slug: 'aleppo',
  name: 'حلب',
  at: [37.16117, 36.20124],
  books: [
    { source: 'yaqut-buldan', volume: 2, page: 282, shamela: 813, text: 'مدينة عظيمة واسعة كثيرة الخيرات طيبة الهواء صحيحة الأديم والماء، وهي قصبة جند قنّسرين' },
  ],
  geonames: [170063],
} satisfies CatalogPlace;

export default aleppo;
