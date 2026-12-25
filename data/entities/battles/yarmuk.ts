import names from '../battleNames.json';
import { legacyUnreviewed, type CatalogBattle } from '@/lib/catalog/types';

const yarmuk = {
  kind: 'BATTLE',
  slug: 'yarmuk',
  name: names['yarmuk'],
  place: { value: 'yarmuk', claims: legacyUnreviewed },
  nameTransliterated: 'Battle of Yarmuk',
  // Carried from the old seed, which an earlier agent extracted from this same
  // work without citations. Its year comes from the Siyar; the evidence for the rest
  // is still owed (AGENTS.md, "Historical evidence data").
  fields: {
    engagement: { value: 'BATTLE', claims: legacyUnreviewed },
  },
  participants: [
    // Carried from the old seed when these people left it; no batch places
    // them here yet.
    { person: 'umar-ibn-al-khattab', isMuslim: true, claims: legacyUnreviewed },
  ],
} satisfies CatalogBattle;

export default yarmuk;
