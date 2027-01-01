import { useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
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
import HadithModes from '@/components/HadithModes';
import type { DrawMode } from '@shared/hadith';
import { People } from '@/components/battles/BattleParts';
import { reportSource, StoryLinkRow, witnessSources } from '@/components/stories/StoryParts';
import { rangeName, reportHadith } from '@shared/stories/story';
import { type SahihHadith, type SahihIndex } from '@shared/sahih';
import { num } from '@shared/quran/arabicNumber';
import { PROPHETS } from '@shared/quran/prophets';
import { storyName } from '@/lib/prophets';
import { toldInHadith } from '@shared/quran/prophets/told';
import Parted from '@/ui/Parted';
import PageHead from '@/ui/PageHead';
import PicturePage, { type usePageScroll, usePicturePage } from '@/ui/PicturePage';
import { Text } from '@/ui/Text';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { PictureRefs, SharedCard } from '@/ui/CardShare';
import Button, { Row } from '@/ui/Button';
import LoadingDots from '@/ui/LoadingDots';
import type { Palette } from '@/lib/theme';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { openAyahPage, openProphetStory, goTo, watchStory } from '@/lib/ways';
import { sahihIndex, fortyOf, isSahihSlug, rememberOpened, useLinkedHadith } from '@/lib/sahih';
import { type ReportAim, SahihBab, SahihHadithView, SahihShareHead } from '@/components/Sahih';
import HadithVideo from '@/components/HadithVideo';
import HadithBooks, { openRecord } from '@/components/HadithBooks';
import OpenButton from '@/ui/OpenButton';
import PrevNext, { type Step } from '@/ui/PrevNext';
import { compilerOf, recordedIn } from '@shared/hadith';
import { appScroll, setCompact } from '@/lib/chrome';
import { useGuiding } from '@/lib/guides';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useStepDone } from '@/lib/hooks/useStepDone';

type PageScroll = ReturnType<typeof usePageScroll>;

function SahihPage({ book, hadith, steps, onScroll, palette, query, part }: { query?: string; part: number; onScroll: PageScroll; book: SahihIndex; hadith: SahihHadith; steps?: { before?: Step; after?: Step }; palette: Palette }) {
  const bottom = useTabBarSpace();
  const forty = fortyOf(book.slug, hadith.n);
  const all = [hadith.n, ...(hadith.also ?? [])];
  const numbers = all.map(each => num(each)).join(' - ');
  const praised = peoplePraisedIn(book.slug, all);
  const telling = drawnTelling(book.slug, hadith);
  const [mode, setMode] = useState<DrawMode>(query ? 'text' : 'drawing');
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const topSpace = useTopBarSpace();
  const positioned = useRef(false);
  const locate: ReportAim['locate'] = target => {
    const inner = scroll.current?.getInnerViewRef();
    if (!inner || positioned.current) return;
    target.measureLayout(inner, (_x, y, _w, height) => {
      if (positioned.current) return;
      positioned.current = true;
      appScroll(() => scroll.current?.scrollTo({ y: Math.max(0, y + height - topSpace - 160), animated: false }), false);
    }, () => {});
  };
  const toMode = (to: DrawMode) => { setMode(to); scroll.current?.scrollTo({ y: 0, animated: false }); };
  const [filming, setFilming] = useState(false);
  const saves = { kind: book.slug, item: String(hadith.n), text: `${book.title} ${num(hadith.n)}` };
  const shareLabel = `شارك ${book.title} ${num(hadith.n)}`;
  const shareHead = <SahihShareHead book={book} hadith={hadith} palette={palette} />;
  const drawn = telling && mode === 'drawing' ? { route: telling.route, node: <DrawnReport report={telling.report} palette={palette} /> } : undefined;
  return (
    <ScrollView ref={scroll} onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 14 }}>
      <PageHead art={book.slug} title={`${book.title} ${numbers}`} sub={telling?.story.name} palette={palette} />
      <SahihBab book={book} n={hadith.n} palette={palette} />
      {telling ? <HadithModes mode={mode} onMode={setMode} onWatch={() => watchStory(telling.story.slug, telling.at)} /> : null}
      {drawn && telling ? (
        <CardWithRow uncapped="home" palette={palette} source={sourcesOf(uniqueSources(witnessSources(telling.report)))} row={<><HadithModes mode={mode} onMode={toMode} onWatch={() => watchStory(telling.story.slug, telling.at)} /><View style={{ flex: 1 }} /><SaveButton saves={saves} /><IconButton name="شارك" Icon={Send} label={shareLabel} onPress={() => shareCard({ content: () => null, paged: () => scenePictures({
          report: telling.report, palette, head: shareHead, foot: <PictureRefs sources={reportSource(telling.report, true)} palette={palette} />,
        }), onVideo: () => setFilming(true) })} /></>}>
          <SahihHadithView book={book} hadith={hadith} palette={palette} drawn={drawn} />
          <HadithVideo told={telling.report} title={telling.story.name} source={`${book.title} ${numbers}`} open={filming} onClose={() => setFilming(false)} palette={palette} />
        </CardWithRow>
      ) : (
        <SharedCard uncapped="home" palette={palette} row={telling ? <><HadithModes mode={mode} onMode={toMode} onWatch={() => watchStory(telling.story.slug, telling.at)} /><View style={{ flex: 1 }} /></> : undefined} shareLabel={shareLabel} saves={saves} shareHead={shareHead}>
          <SahihHadithView book={book} hadith={hadith} palette={palette} aim={query ? { query, part, locate } : undefined} />
        </SharedCard>
      )}
      <StoryOfHadith book={book.slug} n={hadith.n} palette={palette} />
      {praised.length > 0 && (
        <Parted gap={8}>
          <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 17, fontWeight: '700', textAlign: 'right' }}>في مناقب</Text>
          <People people={praised} palette={palette} />
        </Parted>
      )}
      {scenesOf(...all.map(n => ({ book: book.slug, n }))).map(id => <SceneLinkCard key={id} id={id} palette={palette} />)}
      {forty.length > 0 && (
        <Parted gap={8}>
          <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 17, fontWeight: '700', textAlign: 'right' }}>من أخرجه</Text>
          {forty.map(entry => (
            <View key={entry.n} style={{ gap: 10 }}>
              <Card palette={palette} pad={[4, 14]}>
                <HadithBooks boxes={recordedIn(entry)} here={all.map(each => `${book.slug}:${each}`)} onOpen={openRecord} palette={palette} />
              </Card>
              <Row><OpenButton what={`${compilerOf(entry).title} ${num(entry.n)}`} label={`افتح ${compilerOf(entry).title} ${num(entry.n)}`} onPress={() => goTo({ pathname: '/hadith-forty', params: { n: String(entry.n) } })} palette={palette} /></Row>
            </View>
          ))}
        </Parted>
      )}
      {steps && <PrevNext before={steps.before} after={steps.after} />}
    </ScrollView>
  );
}

function StoryOfHadith({ book, n, palette }: { book: string; n: number; palette: Palette }) {
  const stories = storiesOfHadith(book, n);
  const told = book === 'bukhari' ? toldInHadith(n) : [];
  const prophets = PROPHETS.filter(prophet => told.includes(prophet.slug));
  if (!stories.length && !prophets.length) return null;
  return (
    <Parted gap={8}>
      <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 17, fontWeight: '700', textAlign: 'right' }}>{stories.length + prophets.length > 1 ? 'قصص هذا الحديث' : 'قصة هذا الحديث'}</Text>
      {stories.map(story => {
        const refs = story.ayat.flatMap(ayat => ayat.refs).map(citeSource);
        const from = story.reports[0] && reportHadith(story.reports[0]);
        return (
          <CardWithRow uncapped="short" key={story.slug} palette={palette} pad={[10, 14]} gap={8} source={refs.length ? sourcesOf(uniqueSources(refs)) : undefined}>
            <StoryLinkRow first story={story} cited={from?.book !== book || from.n !== n} palette={palette} />
            <People people={story.people} palette={palette} />
            {story.ayat.map(ayat => (
              <Button key={ayat.from + ayat.label} variant="plain" Icon={ChevronLeft} label={`${rangeName(ayat.from, ayat.to)}، ${ayat.label}`}
                onPress={() => openAyahPage(ayat.from)} />
            ))}
          </CardWithRow>
        );
      })}
      {prophets.length ? <Row>{prophets.map(prophet => <Button key={prophet.slug} Icon={ChevronLeft} label={storyName(prophet)} onPress={() => openProphetStory(prophet.slug)} />)}</Row> : null}
    </Parted>
  );
}

export default function HadithSahihScreen() {
  const { book: slug = '', n: at = '', query, part } = useLocalSearchParams<{ book?: string; n?: string; query?: string; part?: string }>();
  const book = isSahihSlug(slug) ? sahihIndex(slug) : undefined;
  useStepDone('find', useGuiding('find') || !!query);
  const all = book?.numbers ?? [];
  const start = all.findIndex(group => group.includes(Number(at)));
  const [index, setIndex] = useState(-1);
  const shown = index >= 0 ? index : start;
  const n = all[shown]?.[0];
  const { palette, onScroll, atHead } = usePicturePage(book?.slug ?? 'hadith', String(n));
  const hadith = useLinkedHadith(book?.slug ?? 'bukhari', n ?? NaN);
  useOnChange([book, n], () => { setCompact(false); if (book && n) rememberOpened(book.slug, n); });
  const back = () => (router.canGoBack() ? router.back() : goTo('/hadith'));
  const topSpace = useTopBarSpace();
  const step = (i: number, which: string): Step | undefined => (book && all[i] ? { name: `الحديث ${which}`, label: `${book.title} ${num(all[i][0])}`, onPress: () => setIndex(i) } : undefined);
  return (
    <PicturePage palette={palette} atHead={atHead && start >= 0}>
      <TopBar back={back} />
      {!book ? null
        : start < 0 ? <Text style={{ color: palette.muted, fontSize: 16, textAlign: 'center', padding: 16, paddingTop: topSpace + 16 }}>{`ليس في ${book.title} المطبوع حديث بهذا الرقم.`}</Text>
        : hadith ? <SahihPage query={shown === start ? query : undefined} part={Number(part ?? 0)} key={hadith.n} book={book} hadith={hadith} onScroll={onScroll} steps={{ before: step(shown - 1, 'السابق'), after: step(shown + 1, 'التالي') }} palette={palette} />
        : <View style={{ flex: 1, paddingHorizontal: 16 }}>
          <PageHead art={book.slug} title={`${book.title} ${num(n)}`} palette={palette} />
          <LoadingDots fill />
        </View>}
    </PicturePage>
  );
}
