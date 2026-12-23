import names from '../battleNames.json';
import { legacyUnreviewed, type CatalogBattle } from '@/lib/catalog/types';

/**
 * Chapter eleven reads it. سار رسول الله صلى الله عليه وسلم إلى تبوك gives the
 * engagement and his own part in it, and both come off the legacy marker.
 *
 * Ali's absence is the one worth naming. It was carried here on the seeds'
 * word, and the graph held a contradictory PARTICIPATED_IN edge beside it that
 * had to be deleted by hand when the attendance flipped. The chapter now says
 * what happened: خلف رسول الله عليا في غزوة تبوك — he was left behind, and left
 * in charge, which is an absence the source remarks on rather than a gap in the
 * roster ([ADR 0013](../../../docs/adr/0013-separate-attendance-from-outcome.md)).
 *
 * The year is the chapter's: [السنة التاسعة:] heads it and the battle's own
 * heading follows a page later, [وفي رجب غزوة تبوك:], so the year cites both
 * (ADR 0024: a chapter heading that makes the reading clear is recorded).
 */
const tabuk = {
  kind: 'BATTLE',
  slug: 'tabuk',
  name: names['tabuk'],
  place: { value: 'tabuk', claims: legacyUnreviewed },
  nameTransliterated: 'Expedition of Tabuk',
  participants: [
    { person: 'abu-bakr-as-siddiq', isMuslim: true, claims: legacyUnreviewed },
    { person: 'umar-ibn-al-khattab', isMuslim: true, claims: legacyUnreviewed },
    { person: 'uthman-ibn-affan', isMuslim: true, claims: legacyUnreviewed },
  ],
} satisfies CatalogBattle;

export default tabuk;
