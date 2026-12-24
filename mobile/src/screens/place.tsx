import type { ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { battleLine, type AppBattle } from '@shared/battles/battle';
import { placeQuote } from '@shared/battles/places';
import { bukhariOrder } from '@shared/battles/roster';
import { BATTLES, placeOf, placeSlugOf, placeTies } from '@shared/history';
import { ayatAt, peopleAt, PERSON_AT, type AyatHere } from '@shared/placeTies';
import { placeWords } from '@shared/hadith/reportText';
import { num } from '@shared/quran/arabicNumber';
import { citeSource, uniqueSources } from '@shared/quiz/sources';
import { battleChapter } from '@shared/stories/chapterBattles';
import { Text } from '@/ui/Text';
import Button from '@/ui/Button';
import { CARD_PAD, CardWithRow } from '@/ui/Card';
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
import { findPerson, personName, PROPHET } from '@/lib/tarajim';
import { ayahMushafWords } from '@/lib/mushaf';
import { storyChapterOf } from '@/lib/stories';
import { back, battleWay, chapterWay, goTo, openAyahPage, openBattle, openPerson, openStory } from '@/lib/ways';
import BattleMap, { FEED_MAP_ASPECT } from '@/components/battles/BattleMap';
import { BattleKindIcon } from '@/components/battles/KindIcon';
import ChapterScene from '@/components/stories/ChapterScene';
import LitAyat from '@/components/quran/text/LitAyat';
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

function AyatHereCard({ item: { keys, refs }, palette }: { item: AyatHere; palette: Palette }) {
  return (
    <CardWithRow palette={palette} pad={[0, CARD_PAD]} gap={0} clip uncapped="later" source={sourcesOf(refs.map(citeSource))}>
      <LitAyat named read="tap" edge={CARD_PAD} onOpen={{ onPress: () => openAyahPage(keys[0]), hint: 'يفتح صفحة الآية' }}
        ayat={keys.map(key => ({ key, words: ayahMushafWords(key), lit: [], number: Number(key.split(':')[1]) }))} menu={keys} palette={palette} />
      <View style={{ gap: 12, paddingVertical: CARD_PAD }}>
        {refs.map(ref => <QuoteBar key={ref.text} pieces={[{ text: ref.text }]} size={17} palette={palette} />)}
      </View>
    </CardWithRow>
  );
}

export default function PlaceScreen() {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const top = useTopBarSpace();
  const bottom = useTabBarSpace();
  const { name = '' } = useLocalSearchParams<{ name?: string }>();
  const slug = placeSlugOf(name);
  const place = slug && placeOf(slug);
  const ayat = slug ? ayatAt(placeTies(), slug) : [];
  const people = slug ? peopleAt(placeTies(), slug) : [];
  const battles = BATTLES.filter(battle => battle.place?.name === name);
  const pictured = battles.filter(battle => battleChapter(battle.slug));
  const plain = battles.filter(battle => !battleChapter(battle.slug));
  const quote = place && placeQuote(place.refs);
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} />
      {place && (
        <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingTop: top, paddingBottom: bottom }}>
          {place.at && <View style={{ aspectRatio: 1 / FEED_MAP_ASPECT }}><BattleMap places={[{ ...place, at: place.at }]} palette={palette} aspect={FEED_MAP_ASPECT} /></View>}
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
            {ayat.length > 0 && (
              <Part title={`آيات نزلت في ${name}`} palette={palette}>
                {ayat.map(item => <AyatHereCard key={item.keys.join()} item={item} palette={palette} />)}
              </Part>
            )}
            {people.map(({ kind, rows }) => (
              <Part key={kind} title={`من ${PERSON_AT[kind]} ${name}`} palette={palette}>
                {rows.map(({ person, disputed, refs }) => {
                  const who = findPerson(person);
                  return who && (
                    <View key={person} style={{ gap: 10 }}>
                      <TapRow role="link" onPress={() => openPerson(person)} style={{ alignItems: 'center', gap: 10 }}>
                        <Text style={{ flex: 1, color: palette.ink, fontSize: 18, textAlign: 'right' }}>{personName(who)}</Text>
                        {disputed && <Text style={{ color: palette.muted, fontSize: 14 }}>على خلاف</Text>}
                      </TapRow>
                      {refs.map(ref => <QuoteBar key={`${ref.isnad} ${ref.text}`} isnad={ref.isnad} pieces={[{ text: ref.text }]} size={17} palette={palette} />)}
                      <Reference sources={sourcesOf(refs.map(citeSource))} palette={palette} />
                    </View>
                  );
                })}
              </Part>
            ))}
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
