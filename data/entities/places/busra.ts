import type { CatalogPlace } from '@/lib/catalog/types';

const busra = {
  kind: 'PLACE',
  slug: 'busra',
  name: 'بصرى',
  at: [36.48163, 32.5174],
  books: [
    { source: 'yaqut-buldan', volume: 1, page: 441, shamela: 436, text: 'إحداهما بالشام من أعمال دمشق، وهي قصبة كورة حوران، مشهورة عند العرب قديما وحديثا' },
  ],
  geonames: [171126],
} satisfies CatalogPlace;

export default busra;
