import type { ComponentProps, ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { BookOpenText, Play } from 'lucide-react-native';
import { num } from '@shared/quran/arabicNumber';
import { pageName, type Prophet } from '@shared/quran/prophets';
import type { ToldStory } from '@shared/quran/prophets/told';
import type { SahihHadith } from '@shared/sahih';
import { PICTURE_SHAPE } from '@shared/stories/chapterPictures';
import { Text } from '@/ui/Text';
import BarShade from '@/ui/BarShade';
import Button from '@/ui/Button';
import type { PostArt } from '@/ui/headArt';
import { DoorWall } from '@/ui/SectionDoors';
import { usePageWidth } from '@/ui/column';
import { ShareHead, SharedCard } from '@/ui/CardShare';
import LoadingDots from '@/ui/LoadingDots';
import OpenButton from '@/ui/OpenButton';
import PageTitle from '@/ui/PageTitle';
import PrevNext from '@/ui/PrevNext';
import Steps from '@/ui/Steps';
import { useTopBarSpace } from '@/ui/TopBar';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { SahihHadithView } from '@/components/Sahih';
import SceneCard from '@/components/scenes/SceneCard';
import { scenesTelling } from '@/lib/links';
import { LAST_PROPHET, prophetLabel, shownProphets } from '@/lib/prophets';
import { sahihIndex, useLinkedHadiths } from '@/lib/sahih';
import type { Palette } from '@/lib/theme';
import { goTo, openProphetScene, openProphetText, openSahih, prophetWay, replaceInTab } from '@/lib/ways';
import PictureBand from './PictureBand';
import { coverPicture } from './pictures';
import SceneCards from './SceneCards';

function Hadith({ hadith, palette }: { hadith: SahihHadith; palette: Palette }) {
  const book = sahihIndex('bukhari');
  const { n } = hadith;
  const name = `${book.title} ${num(n)}`;
  const open = () => openSahih('bukhari', n);
  return (
    <SharedCard uncapped="home" palette={palette} pad={14} shareLabel={`شارك ${name}`} shareHead={<ShareHead title={name} palette={palette} />} saves={{ kind: book.slug, item: String(n), text: name }}
      lead={<OpenButton label={`افتح ${name}`} onPress={open} palette={palette} />}>
      <SahihHadithView book={book} hadith={hadith} palette={palette} onOpen={open} hint={`يفتح ${name}`} />
    </SharedCard>
  );
}

const Part = ({ title, palette, children }: { title: string; palette: Palette; children: ReactNode }) => (
  <View style={{ gap: 12 }}>
    <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 21, fontWeight: '700', textAlign: 'right' }}>{title}</Text>
    {children}
  </View>
);

const PART_PAGES = {
  surahs: { name: 'القصة في القرآن', door: 'في القرآن', line: 'السور التي ذكرتها', art: 'mushaf' },
  hadith: { name: 'القصة في الأحاديث', door: 'في الأحاديث', line: 'ما رُوي فيها', art: 'hadith' },
} as const satisfies Record<string, { name: string; door: string; line: string; art: PostArt }>;
type StoryPart = keyof typeof PART_PAGES;
const partsOf = ({ hadith }: ToldStory): StoryPart[] => (hadith.length ? ['surahs', 'hadith'] : ['surahs']);
export const storyPart = (part: string) => (part in PART_PAGES ? part as StoryPart : undefined);
export const storyPartHead = (prophet: Prophet, part: StoryPart) => ({ art: PART_PAGES[part].art, title: PART_PAGES[part].name, line: PART_PAGES[part].line, sub: pageName(prophet) });

export function StoryHadiths({ story, pages, onStep, onEnd, head, palette }: { story: ToldStory; pages: ComponentProps<typeof Steps>['pages']; onStep: (step: number, turned: boolean) => void; onEnd: (last: boolean) => void; head: ReactNode; palette: Palette }) {
  const hadith = useLinkedHadiths('bukhari', story.hadith);
  if (!hadith) return <LoadingDots fill />;
  const last = hadith.length - 1;
  return (
    <Steps keys={hadith.map(({ n }) => n)} pages={pages} palette={palette} next="الحديث التالي في القصة" onStep={onStep} onEnd={step => onEnd(step === last)}
      renderStep={i => <>
        {i === 0 ? head : null}
        {last > 0 ? <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{`الحديث ${num(i + 1)} من ${num(hadith.length)}`}</Text> : null}
        <Hadith hadith={hadith[i]} palette={palette} />
      </>} />
  );
}

export default function ProphetPage({ prophet, story, onScroll, palette }: { prophet: Prophet; story: ToldStory; onScroll: ComponentProps<typeof ScrollView>['onScroll']; palette: Palette }) {
  const width = usePageWidth();
  const top = useTopBarSpace();
  const bottom = useTabBarSpace();
  const { slug } = prophet;
  const told = scenesTelling(story.places);
  const place = shownProphets.findIndex(each => each.slug === slug);
  const step = (to: number, name: string) => {
    const other = shownProphets[to];
    return other ? { name, label: prophetLabel(other), onPress: () => (other.slug === LAST_PROPHET ? goTo('/stories') : replaceInTab(prophetWay(other.slug))) } : undefined;
  };
  return (
    <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingBottom: bottom }}>
      <View>
        <PictureBand picture={coverPicture(slug)} shape={width / (width / PICTURE_SHAPE + top)} />
        <BarShade />
      </View>
      <View style={{ padding: 16, gap: 28 }}>
        <View style={{ gap: 12 }}>
          <PageTitle text={pageName(prophet)} />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}><Button variant="primary" big Icon={Play} label="شاهد القصة" onPress={() => openProphetScene(slug, 0)} /></View>
            <View style={{ flex: 1 }}><Button big Icon={BookOpenText} label="اقرأ القصة" onPress={() => openProphetText(slug)} /></View>
          </View>
        </View>
        {story.scenes.some(({ drawn }) => drawn) ? <SceneCards slug={slug} scenes={story.scenes} /> : null}
        {told.length ? <Part title="مشاهد في السور" palette={palette}>{told.map(id => <SceneCard key={id} id={id} palette={palette} width={width} />)}</Part> : null}
        <DoorWall palette={palette} doors={partsOf(story).map(part => ({ label: PART_PAGES[part].door, line: PART_PAGES[part].line, art: PART_PAGES[part].art, open: () => goTo({ pathname: '/prophet-part', params: { slug, part } }) }))} />
        <PrevNext before={step(place - 1, 'القصة السابقة')} after={step(place + 1, 'القصة التالية')} />
      </View>
    </ScrollView>
  );
}
