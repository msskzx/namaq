import type { CatalogPersonFile } from '@/lib/catalog/types';

const sallamIbnAbiAlHuqayq = {
  kind: 'PERSON',
  slug: 'sallam-ibn-abi-al-huqayq',
  hasProfile: false,
  fields: {
    fullName: {
      value: 'سَلاَمُ بنُ أَبِي الحُقَيْقِ',
      claims: ['safiyyah-bint-huyayy-siyar/husband-sallam'],
    },
  },
  titles: [],
  relations: [
    {
      type: 'HUSBAND',
      inverse: 'WIFE',
      to: 'safiyyah-bint-huyayy',
      claims: ['safiyyah-bint-huyayy-siyar/husband-sallam'],
    },
  ],
} satisfies CatalogPersonFile;

export default sallamIbnAbiAlHuqayq;
