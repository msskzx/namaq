import names from '../battleNames.json';
import { legacyUnreviewed, type CatalogBattle } from '@/lib/catalog/types';

/**
 * Chapter seven reaches the siege itself. The year is the chapter's own, and
 * the engagement is what the chapter shows: the Prophet went out as soon as he
 * came back from the Khandaq, لا يصلين أحد العصر إلا في بني قريظة.
 *
 * Saad ibn Muadh is here for the judgement they came down to, which killed him
 * — the wound from the Khandaq reopened once he had given it.
 */
const banuQurayzah = {
  kind: 'BATTLE',
  slug: 'banu-qurayzah',
  name: names['banu-qurayzah'],
  place: { value: 'madinah', claims: legacyUnreviewed },
  nameTransliterated: 'Siege of Banu Qurayzah',
  readings: [
    {
      text: 'وقال موسى بن عقبة وعروة: كانت الخندق وبنو قريظة في شوال سنة أربع، وقال المصنف: وهو وهم بين.',
      of: ['siyar-sira-sanah-5#a_banu_qurayzah_year_2'],
    },
  ],
  participants: [
    // Carried from the old seed when these people left it; no batch places
    // them here yet.
    { person: 'ali-ibn-abi-talib', isMuslim: true, claims: legacyUnreviewed },
    { person: 'prophet-muhammad', isMuslim: true, claims: legacyUnreviewed },
    { person: 'al-abbas-ibn-abd-al-muttalib', isMuslim: true, claims: legacyUnreviewed },
  ],
} satisfies CatalogBattle;

export default banuQurayzah;
