import names from '../battleNames.json';
import { legacyUnreviewed, type CatalogBattle } from '@/lib/catalog/types';

const uhud = {
  kind: 'BATTLE',
  slug: 'uhud',
  name: names['uhud'],
  place: { value: 'uhud', claims: legacyUnreviewed },
  nameTransliterated: 'Battle of Uhud',
  /*
   * Both values came off the legacy marker when chapter five was read. The
   * chapter is headed سنة ثلاث من الهجرة and غزوة أحد: وكانت في شوال, and
   * Qatadah dates the fighting to Saturday the eleventh of Shawwal. Ibn Ishaq
   * says للنصف من شوال instead; the model holds no day, so that disagreement
   * is `sira/uhud-date-alt`, DISPUTED, and stays in the description.
   */
  readings: [
    {
      text: 'وقال قتادة: كان المشركون ألفين أو ما شاء الله من ذلك.',
      of: ['siyar-sira-sanah-3#a_uhud_force_others_3'],
    },
  ],
  participants: [
    // Carried from the old seed when these people left it; no batch places
    // them here yet.
    { person: 'abu-bakr-as-siddiq', isMuslim: true, claims: legacyUnreviewed },
    { person: 'umar-ibn-al-khattab', isMuslim: true, claims: legacyUnreviewed },
    { person: 'uthman-ibn-affan', isMuslim: true, claims: legacyUnreviewed },
  ],
} satisfies CatalogBattle;

export default uhud;
