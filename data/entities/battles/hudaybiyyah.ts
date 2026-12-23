import names from '../battleNames.json';
import { legacyUnreviewed, type CatalogBattle } from '@/lib/catalog/types';

/**
 * Chapter eight reads it, so the three fields carried when the seeds were
 * retired come off the marker. نافع, قتادة, الزهري, ابن إسحاق and عروة all
 * give ذو القعدة سنة ست, which is as many chains as this batch has behind any
 * one date.
 *
 * علي بن مسهر's رمضان is left where it is. The chapter marks it تفرد, a single
 * narrator against those five, and it competes over a month the model does not
 * hold; the year the two readings share is what is recorded.
 *
 * The three companions stay on the marker. The chapter has the Prophet going
 * and says nothing that puts any of them there by name.
 */
const hudaybiyyah = {
  kind: 'BATTLE',
  slug: 'hudaybiyyah',
  name: names['hudaybiyyah'],
  nameTransliterated: 'Treaty of Hudaybiyyah',
  participants: [
    { person: 'abu-bakr-as-siddiq', isMuslim: true, claims: legacyUnreviewed },
    { person: 'umar-ibn-al-khattab', isMuslim: true, claims: legacyUnreviewed },
    { person: 'uthman-ibn-affan', isMuslim: true, claims: legacyUnreviewed },
    // Carried from the old seed when he left it; no batch places him here yet.
    { person: 'al-abbas-ibn-abd-al-muttalib', isMuslim: true, claims: legacyUnreviewed },
  ],
} satisfies CatalogBattle;

export default hudaybiyyah;
