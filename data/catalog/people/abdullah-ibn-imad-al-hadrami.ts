import type { CatalogPersonFile } from '@/lib/catalog/types';

const abdullahIbnImadAlHadrami = {
  kind: 'PERSON',
  slug: 'abdullah-ibn-imad-al-hadrami',
  hasProfile: false,
  fields: {
  },
  titles: [],
  relations: [
    {
      type: 'FATHER',
      inverse: 'SON',
      to: 'al-ala-ibn-al-hadrami',
      claims: ['al-ala-ibn-al-hadrami-siyar51/father'],
    },
  ],
} satisfies CatalogPersonFile;

export default abdullahIbnImadAlHadrami;
