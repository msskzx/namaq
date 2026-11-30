import { legacyUnreviewed, type CatalogPersonFile } from '@/lib/catalog/types';

const khalladIbnAmrIbnAlJumuh = {
  kind: 'PERSON',
  slug: 'khallad-ibn-amr-ibn-al-jumuh',
  hasProfile: true,
  fields: {
    fullName: {
      value: 'خَلاَّدُ بنُ عَمْرِو بنِ الجَمُوْحِ الأَنْصَارِيُّ',
      claims: ['khallad-siyar4/fullName'],
    },
  },
  titles: [
    { title: 'companion', name: 'صحابي', nameTransliterated: 'Companion', claims: legacyUnreviewed },
  ],
  relations: [
    { type: 'SON', inverse: 'FATHER', to: 'amr-ibn-al-jumuh', claims: ['khallad-siyar4/father'] },
  ],
} satisfies CatalogPersonFile;

export default khalladIbnAmrIbnAlJumuh;
