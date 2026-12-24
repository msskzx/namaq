import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { battleLine, type AppBattle } from '@shared/battles/battle';
import { placeQuote } from '@shared/battles/places';
import { bukhariOrder } from '@shared/battles/roster';
import { BATTLES, PLACES } from '@shared/history';
import { placeWords } from '@shared/hadith/reportText';
import { num } from '@shared/quran/arabicNumber';
import { citeSource, uniqueSources } from '@shared/quiz/sources';
import { battleChapter } from '@shared/stories/chapterBattles';
import { Text } from '@/ui/Text';
import Button from '@/ui/Button';
import PageTitle from '@/ui/PageTitle';
import PictureCard from '@/ui/PictureCard';
import Preserved from '@/ui/Preserved';
import QuoteBar from '@/ui/QuoteBar';
import Reference from '@/ui/Reference';
import Ring from '@/ui/Ring';
import TapRow from '@/ui/TapRow';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { sourcesOf } from '@/ui/SourceLine';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { PAGE_GUTTER, usePalette, type Palette } from '@/lib/theme';
import { useShrinkOnScroll } from '@/lib/chrome';
import { findPerson, PROPHET } from '@/lib/tarajim';
import { storyChapterOf } from '@/lib/stories';
import { back, battleWay, chapterWay, goTo, openBattle, openStory } from '@/lib/ways';
import BattleMap, { FEED_MAP_ASPECT } from '@/components/battles/BattleMap';
import { BattleKindIcon } from '@/components/battles/KindIcon';
import ChapterScene from '@/components/stories/ChapterScene';
import PersonCards from '@/components/tarajim/PersonCards';

const FIRST_STORIES = 3;
const FIRST_PEOPLE = 4;

function Part({ title, children, palette }: { title: string; children: ReactNode; palette: Palette }) {
  return (
    <View style={{ gap: 10 }}>
      <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 16, textAlign: 'right' }}>{title}</Text>
      {children}
    </View>
  );
}

function BattleParts({ battle, palette }: { battle: AppBattle; palette: Palette }) {
  const chapter = storyChapterOf(battleChapter(battle.slug) ?? '');
  const martyrs = bukhariOrder(battle.martyrs, slug => findPerson(slug)?.nasab?.[0], PROPHET).flatMap(({ slug }) => findPerson(slug) ?? []);
  return (
    <>
      {chapter && (
        <Part title={`من قصص ${battle.name}`} palette={palette}>
          {chapter.stories.slice(0, FIRST_STORIES).map((story, i) => (
            <TapRow key={story.slug} role="link" onPress={() => openStory(story.slug)} style={{ alignItems: 'center', gap: 14 }}>
              <Ring size={36} palette={palette}><Text style={{ color: palette.muted, fontSize: 15 }}>{num(i + 1)}</Text></Ring>
              <Text style={{ flex: 1, color: palette.ink, fontSize: 18, textAlign: 'right' }}>{story.name}</Text>
            </TapRow>
          ))}
          {chapter.stories.length > FIRST_STORIES && <View style={{ alignItems: 'flex-start' }}><Button label={`كل قصص ${battle.name}`} onPress={() => goTo(chapterWay(chapter))} /></View>}
        </Part>
      )}
      {martyrs.length > 0 && (
        <Part title={`من استشهد في ${battle.name}`} palette={palette}>
          <PersonCards people={martyrs.slice(0, FIRST_PEOPLE)} palette={palette} />
          {battle.martyrs.length > FIRST_PEOPLE && <View style={{ alignItems: 'flex-start' }}><Button label={`كل من استشهد في ${battle.name}`} onPress={() => openBattle(battle.slug)} /></View>}
        </Part>
      )}
    </>
  );
}

export default function PlaceScreen() {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const top = useTopBarSpace();
  const bottom = useTabBarSpace();
  const { name = '' } = useLocalSearchParams<{ name?: string }>();
  const place = Object.values(PLACES).find(each => each.name === name);
  const battles = BATTLES.filter(battle => battle.place?.name === name);
  const pictured = battles.filter(battle => battleChapter(battle.slug));
  const plain = battles.filter(battle => !battleChapter(battle.slug));
  const quote = place && placeQuote(place.refs);
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} />
      {place && (
        <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingTop: top, paddingBottom: bottom }}>
          <View style={{ aspectRatio: 1 / FEED_MAP_ASPECT }}><BattleMap places={[place]} palette={palette} aspect={FEED_MAP_ASPECT} /></View>
          <View style={{ padding: PAGE_GUTTER, gap: 20 }}>
            <View style={{ gap: 8 }}>
              <PageTitle text={name} />
              {quote && (
                <QuoteBar tone={palette.rule} palette={palette}>
                  <Preserved passage={placeWords(quote)} quran={palette.quote} style={{ color: palette.ink, fontSize: 18, lineHeight: 31, textAlign: 'right' }} />
                </QuoteBar>
              )}
              <Reference sources={sourcesOf(uniqueSources(place.refs.map(citeSource)))} palette={palette} />
            </View>
            {battles.length > 0 && (
              <Part title="الغزوات والمعارك" palette={palette}>
                {pictured.length > 0 && (
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 }}>
                    {pictured.map(battle => (
                      <PictureCard key={battle.slug} way={battleWay(battle.slug)} picture={<ChapterScene chapter={battleChapter(battle.slug)} />} label={battle.name} line={battleLine(battle)}
                        palette={palette} width={pictured.length === 1 ? '100%' : '48.5%'} />
                    ))}
                  </View>
                )}
                {plain.map(battle => (
                  <TapRow key={battle.slug} role="link" onPress={() => openBattle(battle.slug)} style={{ alignItems: 'center', gap: 10 }}>
                    <BattleKindIcon battle={battle} palette={palette} />
                    <Text style={{ flex: 1, color: palette.ink, fontSize: 18, textAlign: 'right' }}>{battle.name}</Text>
                    <Text style={{ color: palette.muted, fontSize: 14 }}>{battleLine(battle)}</Text>
                  </TapRow>
                ))}
              </Part>
            )}
            {battles.map(battle => <BattleParts key={battle.slug} battle={battle} palette={palette} />)}
          </View>
        </ScrollView>
      )}
    </View>
  );
}
