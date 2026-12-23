import names from '../battleNames.json';
import type { CatalogBattle } from '@/lib/catalog/types';

// Muharram of year three, against Ghatafan at Najd. The chapter says outright
// رجع من غير حرب, which is why the roster carries no status: an engagement
// with no fighting is still a غزوة, and that is what `engagement` records.
const ghazwahDhiAmar = {
  kind: 'BATTLE',
  slug: 'ghazwah-dhi-amar',
  name: names['ghazwah-dhi-amar'],
  nameTransliterated: 'The Expedition of Dhi Amar',
  fields: {
    engagement: { value: 'GHAZWAH', claims: ['sira/dhi-amar'] },
  },
  participants: [],
} satisfies CatalogBattle;

export default ghazwahDhiAmar;
