import type { CatalogPlace } from '@/lib/catalog/types';

const caveOfThawr = {
  kind: 'PLACE',
  slug: 'cave-of-thawr',
  name: 'غار ثور',
  books: [
    { source: 'biladi-maalim', page: 72, shamela: 61, text: 'وَبَهْ غَارُ ثَوْرٍ الَّذِي اخْتَبَأَ فِيهِ رَسُولُ اللَّهِ ﷺ وَصَاحِبُهُ أَوَّلَ مُهَاجَرَتِهِ' },
  ],
} satisfies CatalogPlace;

export default caveOfThawr;
