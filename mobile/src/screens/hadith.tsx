import { NAWAWI_NAME } from '@/lib/nawawi';
import { useCallback, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSwitchIn } from '@/ui/switchIn';
import { useFocusEffect } from 'expo-router';
import { openBab, openBook, openSahih, goTo, sahihWay } from '@/lib/ways';
import { placeOf } from '@shared/sahih';
import { num } from '@shared/quran/arabicNumber';
import { Text } from '@/ui/Text';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import Card, { CardWithRow } from '@/ui/Card';
import Tabs from '@/ui/Tabs';
import Empty from '@/ui/Empty';
import LoadingDots from '@/ui/LoadingDots';
import { usePalette, type Palette } from '@/lib/theme';
import { useShrinkOnScroll } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useTabRetap } from '@/lib/tabRetap';
import { fortyCollection } from '@/lib/hadith';
import { sahihIndex, SAHIH_SLUGS, lastRead, useLinkedHadith, type LastRead } from '@/lib/sahih';
import { hadithFound, type BabHit, type ReportHit } from '@/lib/hadithSearch';
import { useTextSearch } from '@/lib/hooks/useSearch';
import { babWords, openingWords } from '@shared/hadith/reportText';
import type { Passage } from '@shared/bookText';
import Preserved from '@/ui/Preserved';
import OpenButton from '@/ui/OpenButton';
import ZoomOpen from '@/ui/ZoomOpen';
import QuoteBar from '@/ui/QuoteBar';
import { FortyList } from '@/components/FortyCard';
import { openAdhkar } from '@/lib/adhkar';
import { List, ScrollText } from 'lucide-react-native';
import PictureLink from '@/ui/PictureLink';
import { BAYQUNIYYA } from '@shared/hadith/bayquniyya';

function ContinueCard({ read, palette }: { read: LastRead; palette: Palette }) {
  const book = sahihIndex(read.slug);
  const hadith = useLinkedHadith(read.slug, read.n);
  const kitab = placeOf(book, read.n)?.kitab;
  const name = `${book.title} ${num(read.n)}`;
  return (
    <ZoomOpen way={sahihWay(read.slug, read.n)}>{go => <CardWithRow palette={palette} gap={6} onPress={go} accessibilityHint={`يفتح ${name}`} lead={<OpenButton label={`افتح ${name}`} onPress={go} />}
      source={[{ line: `${name}${kitab ? `، ${kitab.title}` : ''}`, quotes: [{ text: `${book.title}، ${book.edition}` }], links: [{ label: 'الكتاب في المكتبة الشاملة', url: `https://shamela.ws/book/${book.shamela}` }] }]}>
      <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>تابع من حيث وقفت</Text>
      {hadith ? <QuoteBar palette={palette}>
        <Preserved passage={openingWords(read.slug, hadith)} quran={palette.quote} lines={3} style={{ color: palette.ink, fontSize: 18, lineHeight: 18 * 1.7, textAlign: 'right' }} />
      </QuoteBar> : null}
    </CardWithRow>}</ZoomOpen>
  );
}

function Books({ palette }: { palette: Palette }) {
  const forty = fortyCollection().books.nawawi;
  return (
    <View style={{ gap: 8 }}>
      {SAHIH_SLUGS.map(slug => { const { title, author } = sahihIndex(slug); return <PictureLink key={slug} door Icon={ScrollText} art={slug} title={title} sub={author} onPress={() => openBook(slug)} palette={palette} />; })}
      <PictureLink door Icon={ScrollText} art="forty" title={forty.title} sub={NAWAWI_NAME} onPress={() => openBook('forty')} palette={palette} />
      <PictureLink door Icon={List} art="adhkar" title="الأذكار" sub={NAWAWI_NAME} onPress={() => openAdhkar(null)} palette={palette} />
      <PictureLink door Icon={ScrollText} art="mustalah" title={BAYQUNIYYA.title} sub={BAYQUNIYYA.author} onPress={() => goTo('/bayquniyya')} palette={palette} />
    </View>
  );
}

type Found = 'hadith' | 'babs' | 'forty';

const FOUND: readonly Found[] = ['hadith', 'babs', 'forty'];

const SEARCH_STEP = 40;

function ReportCard({ hit, palette }: { hit: ReportHit; palette: Palette }) {
  const hadith = useLinkedHadith(hit.book, hit.n);
  return <Hit hit={hit} words={hadith ? openingWords(hit.book, hadith) : undefined} palette={palette} />;
}

function Hit({ hit, words, palette }: { hit: ReportHit | BabHit; words?: Passage; palette: Palette }) {
  const book = sahihIndex(hit.book);
  const kitab = 'kitab' in hit && !hit.n ? book.kitabs.find(each => each.n === hit.kitab) : placeOf(book, hit.n)?.kitab;
  return (
    <Card palette={palette} pad={[10, 14]} gap={4} accessibilityRole="link" onPress={() => ('kitab' in hit && !hit.n ? openBab(hit.book, hit.kitab, hit.bab) : openSahih(hit.book, hit.n))}>
      <Text numberOfLines={1} style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>{`${book.title}${hit.n ? ` ${num(hit.n)}` : ''}، ${kitab?.title ?? ''}`}</Text>
      {words ? <Preserved passage={words} quran={palette.quote} lines={3} style={{ color: palette.ink, fontSize: 16, lineHeight: 28, textAlign: 'right' }} /> : null}
    </Card>
  );
}

export default function HadithScreen() {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  useTabRetap('hadith', () => scroll.current?.scrollTo({ y: 0, animated: true }));
  const [query, setQuery] = useState('');
  const { query: typed, found, waiting } = useTextSearch(query, hadithFound);
  const [picked, setPicked] = useState<{ typed: string; key: Found } | null>(null);
  const lists = found ? ([
    { key: 'hadith', label: `الأحاديث ${num(found.hadith.length)}`, size: found.hadith.length },
    { key: 'babs', label: `الأبواب ${num(found.babs.length)}`, size: found.babs.length },
    { key: 'forty', label: `الأربعون ${num(found.forty.length)}`, size: found.forty.length },
  ] as const).filter(list => list.key === 'hadith' || list.size) : [];
  const list: Found = (picked?.typed === typed ? lists.find(each => each.key === picked.key)?.key : undefined)
    ?? lists.find(each => each.size)?.key ?? 'hadith';
  const switchIn = useSwitchIn(list, FOUND);
  const [drawn, setDrawn] = useState({ typed: '', list, count: SEARCH_STEP });
  const count = drawn.typed === typed && drawn.list === list ? drawn.count : SEARCH_STEP;
  const [, setSeen] = useState(0);
  const read = lastRead();
  useFocusEffect(useCallback(() => { setSeen(was => was + 1); }, []));
  const scrolled = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    onScroll(event);
    const { contentOffset, layoutMeasurement, contentSize } = event.nativeEvent;
    if (found && contentOffset.y + layoutMeasurement.height > contentSize.height - 800) setDrawn({ typed, list, count: count + SEARCH_STEP });
  };
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في الأبواب والأحاديث', label: 'ابحث في الصحيحين' }} />
      <ScrollView ref={scroll} onScroll={scrolled} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ padding: 16, paddingTop: found || waiting || read ? topSpace + 16 : topSpace, paddingBottom: bottom, gap: 24 }}>
        {found ? <>
          {lists.length > 1 && <Tabs label="نتائج البحث" options={lists.map(({ key, label }) => ({ key, label }))} value={list} onChange={key => setPicked({ typed, key })} palette={palette} fill />}
          <Animated.View key={list} entering={switchIn} style={{ gap: 12 }}>
            {list === 'babs' && found.babs.slice(0, count).map(hit => {
              const title = sahihIndex(hit.book).kitabs.find(each => each.n === hit.kitab)?.babs[hit.bab]?.title;
              return <Hit key={`b-${hit.book}-${hit.kitab}-${hit.bab}`} hit={hit} words={title ? babWords(hit.book, hit.kitab, title) : undefined} palette={palette} />;
            })}
            {list === 'forty' && <FortyList entries={found.forty.slice(0, count)} palette={palette} onOpen={n => goTo({ pathname: '/hadith-forty', params: { n: String(n) } })} />}
            {list === 'hadith' && <>
              {found.hadith.slice(0, count).map(hit => <ReportCard key={`h-${hit.book}-${hit.n}`} hit={hit} palette={palette} />)}
              {!found.hadith.length && <Empty text="لا حديث فيه هذه الكلمات" palette={palette} />}
            </>}
          </Animated.View>
        </> : waiting ? <LoadingDots label="يبحث في الصحيحين" /> : <>
          {read && <ContinueCard read={read} palette={palette} />}
          <Books palette={palette} />
        </>}
      </ScrollView>
    </View>
  );
}
