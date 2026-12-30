import type { SceneHadithLink, SceneLink } from '@shared/scenes/links';
import { num } from '@shared/quran/arabicNumber';
import { sahihName } from '@shared/sahih';
import { FEATURE_ICON } from '@/components/featureIcons';
import { fortyCollection } from '@/lib/hadith';
import { battleOf } from '@/lib/battles';
import { storyDrawn } from '@/lib/links';
import { findPerson, personName } from '@/lib/tarajim';
import { fortyWay, openBattle, openPerson, openSahih, openStory, openWay } from '@/lib/ways';
import IconButton from '@/ui/IconButton';

function hadithWay(link: SceneHadithLink) {
  const { book, n } = link;
  if (book !== 'tirmidhi') return { label: sahihName(fortyCollection().books[book], n, num), open: () => openSahih(book, n) };
  const entry = fortyCollection().entries.find(({ records }) => records.some(record => record.book === book && record.number === n));
  return entry && { label: entry.heading, open: () => openWay(fortyWay(entry.n)) };
}

const MOST = 2;

export default function SceneWay({ links }: { links: SceneLink[] }) {
  const [hadith] = links.flatMap(link => ('book' in link ? hadithWay(link) ?? [] : []));
  const [person] = links.flatMap(link => ('person' in link ? findPerson(link.person) ?? [] : []));
  const [battle] = links.flatMap(link => ('battle' in link ? battleOf(link.battle) ?? [] : []));
  const story = storyDrawn(links);
  return [
    hadith && <IconButton key="hadith" name="الحديث" Icon={FEATURE_ICON.hadith} label={`افتح ${hadith.label}`} role="link" onPress={hadith.open} />,
    story && <IconButton key="story" name="القصة" Icon={FEATURE_ICON.stories} label={`افتح قصة ${story.name}`} role="link" onPress={() => openStory(story.slug)} />,
    battle && <IconButton key="battle" name="الغزوة" Icon={FEATURE_ICON.battles} label={`افتح ${battle.name}`} role="link" onPress={() => openBattle(battle.slug)} />,
    person && <IconButton key="person" name="الترجمة" Icon={FEATURE_ICON.person} label={`افتح صفحة ${personName(person)}`} role="link" onPress={() => openPerson(person.slug)} />,
  ].filter(Boolean).slice(0, MOST);
}
