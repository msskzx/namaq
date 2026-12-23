import names from '../battleNames.json';
import { legacyUnreviewed, type CatalogBattle } from '@/lib/catalog/types';

/**
 * Chapter seven is the first text in this batch to describe the battle rather
 * than mention it, and it gives the two counts outright: عشرة آلاف against
 * ثلاثة آلاف. The year and the engagement come off the legacy marker with it.
 *
 * The month does not: al-Waqidi puts it in ذو القعدة and Ibn Ishaq in شوال,
 * and the book prefers neither. The year four of Musa ibn Uqba and Urwah is a
 * rival the author himself sets aside.
 */
const khandaq = {
  kind: 'BATTLE',
  slug: 'khandaq',
  name: names['khandaq'],
  place: { value: 'madinah', claims: legacyUnreviewed },
  nameTransliterated: 'Battle of the Trench',
  readings: [
    {
      text: 'وقال موسى بن عقبة وعروة: كانت الخندق وبنو قريظة في شوال سنة أربع، وقال المصنف: وهو وهم بين.',
      of: ['siyar-sira-sanah-5#a_khandaq_year_2'],
    },
  ],
  participants: [
    // Carried from the old seed when these people left it; no batch places
    // them here yet.
    { person: 'abu-bakr-as-siddiq', isMuslim: true, claims: legacyUnreviewed },
    { person: 'ali-ibn-abi-talib', isMuslim: true, claims: legacyUnreviewed },
    { person: 'prophet-muhammad', isMuslim: true, claims: legacyUnreviewed },
    { person: 'umar-ibn-al-khattab', isMuslim: true, claims: legacyUnreviewed },
    { person: 'uthman-ibn-affan', isMuslim: true, claims: legacyUnreviewed },
    { person: 'talhah-ibn-ubaydullah', isMuslim: true, claims: legacyUnreviewed },
    { person: 'abdur-rahman-ibn-awf', isMuslim: true, claims: legacyUnreviewed },
    { person: 'abu-ubaydah-ibn-al-jarrah', isMuslim: true, claims: legacyUnreviewed },
    // Carried from the old seed when he left it; no batch places him here yet.
    { person: 'al-abbas-ibn-abd-al-muttalib', isMuslim: true, claims: legacyUnreviewed },
  ],
} satisfies CatalogBattle;

export default khandaq;
