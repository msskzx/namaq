import names from '../battleNames.json';
import { legacyUnreviewed, type CatalogBattle } from '@/lib/catalog/types';

// Carried from the old seed when the rows of the people who fought here were
// retired. The year is al-Dhahabi's sira's: the siege is told inside its chapter
// [ثم دخلت سنة ثمان من الهجرة:], marching from Hunayn في شوال (ADR 0024). The other
// values are still owed their evidence.
const taif = {
  kind: 'BATTLE',
  slug: 'taif',
  name: names['taif'],
  place: { value: 'taif', claims: legacyUnreviewed },
  nameTransliterated: 'Siege of Taif',
  participants: [
    { person: 'abu-bakr-as-siddiq', isMuslim: true, claims: legacyUnreviewed },
    { person: 'prophet-muhammad', isMuslim: true, claims: legacyUnreviewed },
    { person: 'umar-ibn-al-khattab', isMuslim: true, claims: legacyUnreviewed },
    { person: 'al-abbas-ibn-abd-al-muttalib', isMuslim: true, claims: legacyUnreviewed },
  ],
} satisfies CatalogBattle;

export default taif;
