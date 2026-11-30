import type { CatalogPersonFile } from '@/lib/catalog/types';

// data/history/batches/hatib-ibn-abi-baltaah, entry 9.
const amrIbnUmayrAlLakhmi = {
  kind: 'PERSON',
  slug: 'amr-ibn-umayr-al-lakhmi',
  hasProfile: false,
  fields: {
  },
  titles: [],
  relations: [
    {
      type: 'SON',
      inverse: 'FATHER',
      to: 'umayr-ibn-salamah-al-lakhmi',
      claims: ['hatib-ibn-abi-baltaah-siyar9/father-of-amr'],
    },
  ],
} satisfies CatalogPersonFile;

export default amrIbnUmayrAlLakhmi;