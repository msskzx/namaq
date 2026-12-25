import names from '../battleNames.json';
import { legacyUnreviewed, type CatalogBattle } from '@/lib/catalog/types';

// Carried from the old seed when its rows were retired. Its year comes from
// the Siyar; the values below are in use with their evidence owed.
const fathJerusalem = {
  kind: 'BATTLE',
  slug: 'fath-jerusalem',
  name: names['fath-jerusalem'],
  place: { value: 'jerusalem', claims: legacyUnreviewed },
  nameTransliterated: 'Conquest of Jerusalem',
  fields: {
    engagement: { value: 'BATTLE', claims: legacyUnreviewed },
  },
  participants: [
    { person: 'abu-ubaydah-ibn-al-jarrah', isMuslim: true, claims: legacyUnreviewed },
    // Carried from the old seed when these people left it; no batch places
    // them here yet.
    { person: 'umar-ibn-al-khattab', isMuslim: true, claims: legacyUnreviewed },
  ],
} satisfies CatalogBattle;

export default fathJerusalem;
