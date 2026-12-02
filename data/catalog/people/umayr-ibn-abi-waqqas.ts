import type { CatalogPersonFile } from '@/lib/catalog/types';

/**
 * One of the fourteen the sira names as the dead of Badr. He had no subject in
 * the app until this batch reached the roster, so the catalog creates him:
 * nothing under prisma/ declares him, which makes this module his only author.
 */
// Sa'd's brother, which is how the roster identifies him.
const umayrIbnAbiWaqqas = {
  kind: 'PERSON',
  slug: 'umayr-ibn-abi-waqqas',
  hasProfile: true,
  fields: {
  },
  titles: [],
  relations: [],
} satisfies CatalogPersonFile;

export default umayrIbnAbiWaqqas;
