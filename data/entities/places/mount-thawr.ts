import type { CatalogPlace } from '@/lib/catalog/types';

const mountThawr = {
  kind: 'PLACE',
  slug: 'mount-thawr',
  name: 'ثور',
  at: [39.8519, 21.36949],
  books: [
    { source: 'yaqut-buldan', volume: 2, page: 86, shamela: 617, text: 'اسم جبل بمكة فيه الغار الذي اختفى فيه النبيّ، ﷺ' },
    { source: 'biladi-maalim', page: 72, shamela: 61, text: 'ثَوْرٌ جَبَلٌ جَنُوبَ مَكَّةَ عَالٍ أَغْبَرُ يُرَى مِنْ جَمِيعِ نَوَاحِيهَا الْمُرْتَفِعَةِ' },
  ],
  geonames: [410112],
} satisfies CatalogPlace;

export default mountThawr;
