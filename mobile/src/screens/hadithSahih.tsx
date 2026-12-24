import { useCallback, useRef, useState } from 'react';
import { FlatList, ScrollView, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ChevronLeft, Send } from 'lucide-react-native';
import Card, { CardWithRow } from '@/ui/Card';
import { sourcesOf } from '@/ui/SourceLine';
import { citeSource, uniqueSources } from '@shared/quiz/sources';
import { drawnTelling, peoplePraisedIn, scenesOf, storiesOfHadith } from '@/lib/links';
import SceneLinkCard from '@/components/scenes/SceneLinkCard';
import { DrawnReport, scenePictures } from '@/components/HadithScene';
import IconButton from '@/ui/IconButton';
import SaveButton from '@/ui/SaveButton';
import { shareCard } from '@/lib/shareImage';
import Tabs from '@/ui/Tabs';
import { STORY_MODES, type StoryMode } from '@shared/hadith';
import HadithStudio from '@/components/HadithStudio';
import { People } from '@/components/battles/BattleParts';
import { reportSource, StoryLinkRow, witnessSources } from '@/components/stories/StoryParts';
import { rangeName, reportHadith } from '@shared/stories/story';
import { placeOf, type SahihHadith, type SahihIndex } from '@shared/sahih';
import { num } from '@shared/quran/arabicNumber';
import { PROPHETS, prophetName } from '@shared/quran/prophets';
import { toldInHadith } from '@shared/quran/prophets/told';
import { Text } from '@/ui/Text';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { PictureRefs, SharedCard, ShareHead } from '@/ui/CardShare';
import Button, { Row } from '@/ui/Button';
import LoadingDots from '@/ui/LoadingDots';
import { usePalette, type Palette } from '@/lib/theme';
import { useShrinkOnScroll } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { openAyahPage, openProphetStory, goTo } from '@/lib/ways';
import { sahihIndex, fortyOf, isSahihSlug, rememberOpened, useLinkedHadith } from '@/lib/sahih';
import { SahihHadithView, SahihHead } from '@/components/Sahih';
import HadithVideo from '@/components/HadithVideo';
import HadithBooks, { openRecord } from '@/components/HadithBooks';
import OpenButton from '@/ui/OpenButton';
import PrevNext, { type Step } from '@/ui/PrevNext';
import { compilerOf, recordedIn } from '@shared/hadith';
import { useWebScrollEnd } from '@/lib/hooks/useWebScrollEnd';
import { useOnChange } from '@/lib/hooks/useOnChange';

function SahihPage({ book, hadith, width, steps, palette }: { book: SahihIndex; hadith: SahihHadith; width?: number; steps?: { before?: Step; after?: Step }; palette: Palette }) {
  const onScroll = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const place = placeOf(book, hadith.n);
  const forty = fortyOf(book.slug, hadith.n);
  const all = [hadith.n, ...(hadith.also ?? [])];
  const numbers = all.map(each => num(each)).join(' - ');
  const praised = peoplePraisedIn(book.slug, all);
  const telling = drawnTelling(book.slug, hadith);
  const [mode, setMode] = useState<StoryMode>('drawing');
  const [filming, setFilming] = useState(false);
  const saves = { kind: book.slug, item: String(hadith.n), text: `${book.title} ${num(hadith.n)}` };
  const shareLabel = `شارك ${book.title} ${num(hadith.n)}`;
  const shareHead = <ShareHead title={`${book.title} ${numbers}`} sub={place ? `${place.kitab.title}${place.bab?.title ? ` › ${place.bab.title}` : ''}` : undefined} palette={palette} />;
  const drawn = telling && mode === 'drawing' ? { route: telling.route, node: <DrawnReport report={telling.report} palette={palette} /> } : undefined;
  return (
    <ScrollView style={width ? { width, direction: 'rtl' } : { flex: 1, direction: 'rtl' }} onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, gap: 14 }}>
      <SahihHead book={book} n={hadith.n} also={hadith.also} palette={palette} />
      {telling ? <Tabs label="طريقة العرض" options={STORY_MODES} value={mode} onChange={setMode} palette={palette} fill /> : null}
      {telling && mode === 'studio' ? (
        <CardWithRow uncapped="home" palette={palette} source={sourcesOf(uniqueSources(witnessSources(telling.report)))}>
          <HadithStudio told={telling.report} title={telling.story.name} source={`${book.title} ${numbers}`} palette={palette} />
        </CardWithRow>
      ) : null}
      {drawn && telling ? (
        <CardWithRow uncapped="home" palette={palette} source={sourcesOf(uniqueSources(witnessSources(telling.report)))} row={<><SaveButton saves={saves} /><IconButton name="شارك" Icon={Send} label={shareLabel} onPress={() => shareCard({ content: () => null, paged: () => scenePictures({
          report: telling.report, palette, head: shareHead, foot: <PictureRefs sources={reportSource(telling.report, true)} palette={palette} />,
        }), onVideo: () => setFilming(true) })} /></>}>
          <SahihHadithView book={book} hadith={hadith} palette={palette} drawn={drawn} />
          <HadithVideo told={telling.report} title={telling.story.name} source={`${book.title} ${numbers}`} open={filming} onClose={() => setFilming(false)} palette={palette} />
        </CardWithRow>
      ) : telling && mode === 'studio' ? null : (
        <SharedCard uncapped="home" palette={palette} shareLabel={shareLabel} saves={saves} shareHead={shareHead}>
          <SahihHadithView book={book} hadith={hadith} palette={palette} />
        </SharedCard>
      )}
      <InHadith book={book.slug} n={hadith.n} palette={palette} />
      {praised.length > 0 && (
        <View style={{ gap: 8 }}>
          <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 17, fontWeight: '700', textAlign: 'right' }}>في مناقب</Text>
          <People people={praised} palette={palette} />
        </View>
      )}
      {scenesOf(...all.map(n => ({ book: book.slug, n }))).map(id => <SceneLinkCard key={id} id={id} palette={palette} />)}
      {forty.length > 0 && (
        <View style={{ gap: 8 }}>
          <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 17, fontWeight: '700', textAlign: 'right' }}>من أخرجه</Text>
          {forty.map(entry => (
            <View key={entry.n} style={{ gap: 10 }}>
              <Card palette={palette} pad={[4, 14]}>
                <HadithBooks boxes={recordedIn(entry)} here={all.map(each => `${book.slug}:${each}`)} onOpen={openRecord} palette={palette} />
              </Card>
              <OpenButton what={`${compilerOf(entry).title} ${num(entry.n)}`} label={`افتح ${compilerOf(entry).title} ${num(entry.n)}`} onPress={() => goTo({ pathname: '/hadith-forty', params: { n: String(entry.n) } })} palette={palette} />
            </View>
          ))}
        </View>
      )}
      {steps && <PrevNext before={steps.before} after={steps.after} />}
    </ScrollView>
  );
}

function InHadith({ book, n, palette }: { book: string; n: number; palette: Palette }) {
  const stories = storiesOfHadith(book, n);
  const told = book === 'bukhari' ? toldInHadith(n) : [];
  const prophets = PROPHETS.filter(prophet => told.includes(prophet.slug));
  if (!stories.length && !prophets.length) return null;
  return (
    <View style={{ gap: 8 }}>
      <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 17, fontWeight: '700', textAlign: 'right' }}>في هذا الحديث</Text>
      {stories.map(story => (
        <CardWithRow uncapped="short" key={story.slug} palette={palette} pad={[10, 14]} gap={8} source={sourcesOf(uniqueSources([
          ...story.reports.filter(report => reportHadith(report)?.n === n && reportHadith(report)?.book === book).map(report => citeSource({ text: '', cite: report.cite, url: report.url })),
          ...story.ayat.flatMap(ayat => ayat.refs).map(citeSource)]))}>
          <People people={story.people} palette={palette} />
          <StoryLinkRow story={story} palette={palette} />
          {story.ayat.map(ayat => (
            <Button key={ayat.from + ayat.label} variant="plain" Icon={ChevronLeft} label={`${rangeName(ayat.from, ayat.to)} · ${ayat.label}`}
              onPress={() => openAyahPage(ayat.from)} />
          ))}
        </CardWithRow>
      ))}
      {prophets.length ? <Row>{prophets.map(prophet => <Button key={prophet.slug} Icon={ChevronLeft} label={`قصة ${prophetName(prophet)}`} onPress={() => openProphetStory(prophet.slug)} />)}</Row> : null}
    </View>
  );
}

function NumberedPage({ n, ...props }: Omit<Parameters<typeof SahihPage>[0], 'hadith'> & { n: number }) {
  const hadith = useLinkedHadith(props.book.slug, n);
  return hadith ? <SahihPage {...props} hadith={hadith} /> : <View style={{ width: props.width }}><LoadingDots fill /></View>;
}

export default function HadithSahihScreen() {
  const palette = usePalette();
  const { book: slug = '', n: at = '' } = useLocalSearchParams<{ book?: string; n?: string }>();
  const book = isSahihSlug(slug) ? sahihIndex(slug) : undefined;
  const all = book?.numbers ?? [];
  const start = all.findIndex(group => group.includes(Number(at)));
  const [index, setIndex] = useState(-1);
  const shown = index >= 0 ? index : start;
  const n = all[shown]?.[0];
  useOnChange([book, n], () => { if (book && n) rememberOpened(book.slug, n); });
  const [width, setWidth] = useState(0);
  const list = useRef<FlatList<number[]>>(null);
  const settle = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!width) return;
    const to = Math.round(Math.abs(event.nativeEvent.contentOffset.x) / width);
    if (to >= 0 && to < all.length) setIndex(to);
  }, [width, all.length]);
  const web = useWebScrollEnd(settle, width);
  const layout = useCallback((_: unknown, i: number) => ({ length: width, offset: width * i, index: i }), [width]);
  const back = () => (router.canGoBack() ? router.back() : goTo('/hadith'));
  const topSpace = useTopBarSpace();
  const step = (i: number, which: string): Step | undefined => (book && all[i] ? {
    name: `الحديث ${which}`, label: `${book.title} ${num(all[i][0])}`,
    onPress: () => { web.moved(); list.current?.scrollToIndex({ index: i, animated: true }); setIndex(i); },
  } : undefined);
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} />
      {!book ? null
        : start < 0 ? <Text style={{ color: palette.muted, fontSize: 16, textAlign: 'center', padding: 16, paddingTop: topSpace + 16 }}>{`ليس في ${book.title} المطبوع حديث بهذا الرقم.`}</Text>
        : <View key={book.slug} style={{ flex: 1, direction: 'ltr' }} onLayout={event => setWidth(event.nativeEvent.layout.width)}>
          {width > 0 && <FlatList ref={list} data={all} horizontal inverted pagingEnabled showsHorizontalScrollIndicator={false}
            keyExtractor={item => String(item[0])} getItemLayout={layout} initialScrollIndex={start}
            initialNumToRender={1} maxToRenderPerBatch={2} windowSize={3}
            onMomentumScrollEnd={settle} onScroll={web.scrolled} scrollEventThrottle={32} onScrollToIndexFailed={() => {}}
            renderItem={({ item, index: i }) => <NumberedPage book={book} n={item[0]} width={width} steps={{ before: step(i - 1, 'السابق'), after: step(i + 1, 'التالي') }} palette={palette} />} />}
        </View>}
    </View>
  );
}
