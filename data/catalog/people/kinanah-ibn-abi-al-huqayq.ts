import type { CatalogPersonFile } from '@/lib/catalog/types';

const kinanahIbnAbiAlHuqayq = {
  kind: 'PERSON',
  slug: 'kinanah-ibn-abi-al-huqayq',
  hasProfile: false,
  fields: {
    fullName: {
      value: 'كِنَانَةُ بن أَبِي الحُقَيْقِ',
      claims: ['safiyyah-bint-huyayy-siyar/husband-kinanah'],
    },
  },
  titles: [],
  relations: [
    {
      type: 'HUSBAND',
      inverse: 'WIFE',
      to: 'safiyyah-bint-huyayy',
      claims: ['safiyyah-bint-huyayy-siyar/husband-kinanah'],
    },
  ],
} satisfies CatalogPersonFile;

export default kinanahIbnAbiAlHuqayq;
