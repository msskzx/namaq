import names from '../battleNames.json';
import { legacyUnreviewed, type CatalogBattle } from '@/lib/catalog/types';

// Abdullah ibn Jahsh carried sealed orders he was not to open for two days.
// The killing of Ibn al-Hadrami fell in a sacred month, which the Prophet
// disowned and al-Baqarah 217 answered. Its leader has no subject here yet.
const sariyyahNakhlah = {
  kind: 'BATTLE',
  slug: 'sariyyah-nakhlah',
  name: names['sariyyah-nakhlah'],
  place: { value: 'nakhlah', claims: legacyUnreviewed },
  nameTransliterated: 'The Expedition of Nakhlah',
  fields: {
    engagement: { value: 'SARIYYAH', claims: ['sira/nakhlah'] },
  },
  participants: [],
} satisfies CatalogBattle;

export default sariyyahNakhlah;
