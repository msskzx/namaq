import type { CatalogPersonFile } from '@/lib/catalog/types';

const huyayyIbnAkhtab = {
  kind: 'PERSON',
  slug: 'huyayy-ibn-akhtab',
  hasProfile: false,
  fields: {
    fullName: {
      value: 'حُيَيِّ بنِ أَخْطَبَ بنِ سَعْيَةَ',
      claims: ['safiyyah-bint-huyayy-siyar/father'],
    },
  },
  titles: [],
  relations: [
    {
      type: 'FATHER',
      inverse: 'DAUGHTER',
      to: 'safiyyah-bint-huyayy',
      claims: ['safiyyah-bint-huyayy-siyar/father'],
    },
  ],
} satisfies CatalogPersonFile;

export default huyayyIbnAkhtab;
