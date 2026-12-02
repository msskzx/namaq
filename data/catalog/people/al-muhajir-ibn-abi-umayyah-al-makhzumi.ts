import type { CatalogPersonFile } from '@/lib/catalog/types';

/**
 * See data/history/batches/asma-bint-al-numan-al-kindiyyah/summary.md for the
 * marriage claim this module exists to hold the other side of.
 */
const alMuhajirIbnAbiUmayyahAlMakhzumi = {
  kind: 'PERSON',
  slug: 'al-muhajir-ibn-abi-umayyah-al-makhzumi',
  hasProfile: false,
  fields: {
  },
  titles: [],
  relations: [
    {
      type: 'HUSBAND',
      inverse: 'WIFE',
      to: 'asma-bint-al-numan-al-kindiyyah',
      claims: ['asma-bint-al-numan-al-kindiyyah-siyar/husband-al-muhajir'],
    },
  ],
} satisfies CatalogPersonFile;

export default alMuhajirIbnAbiUmayyahAlMakhzumi;
