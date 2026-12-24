import { NAWAWI } from '@/lib/nawawi';
import { useCallback, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSwitchIn } from '@/ui/switchIn';
import { useFocusEffect } from 'expo-router';
import { fortyWay, openBab, openBook, openKitab, openSahih, goTo, sahihWay } from '@/lib/ways';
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
import { SahihShape } from '@/components/Sahih';
import { babWords, openingWords } from '@shared/hadith/reportText';
import type { Passage } from '@shared/bookText';
import Preserved from '@/ui/Preserved';
import OpenButton from '@/ui/OpenButton';
import ZoomOpen from '@/ui/ZoomOpen';
import QuoteBar from '@/ui/QuoteBar';
import TapRow from '@/ui/TapRow';
import NumberGrid from '@/ui/NumberGrid';
import { AddedHead, FortyList } from '@/components/FortyCard';
import { AdhkarBook } from '@/components/Adhkar';
import Button from '@/ui/Button';
import { Library, ScrollText } from 'lucide-react-native';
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

function FortyShape({ onOpenBook, palette }: { onOpenBook: () => void; palette: Palette }) {
  const { books, entries } = fortyCollection();
  const { title } = books.nawawi;
  const own = entries.filter(entry => !entry.source);
  const grid = (shown: typeof entries) => <NumberGrid numbers={shown.map(entry => entry.n)} label={n => shown.find(entry => entry.n === n)?.heading ?? num(n)} palette={palette} wayOf={fortyWay} />;
  return <>
    <Card palette={palette} gap={12}>
      <TapRow role="link" label={title} onPress={onOpenBook}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 24, textAlign: 'right' }}>{title}</Text>
          <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{`${NAWAWI}، ${num(own.length)} حديثًا`}</Text>
        </View>
      </TapRow>
      {grid(own)}
    </Card>
    <Card palette={palette} gap={12}>
      <AddedHead size={24} palette={palette} />
      {grid(entries.filter(entry => entry.source))}
    </Card>
  </>;
}

function BayquniyyaShape({ palette }: { palette: Palette }) {
  return (
    <Card palette={palette} gap={12}>
      <TapRow role="link" label={BAYQUNIYYA.title} onPress={() => goTo('/bayquniyya')}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 24, textAlign: 'right' }}>{BAYQUNIYYA.title}</Text>
          <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{`${BAYQUNIYYA.author}، ${num(BAYQUNIYYA.verses.length)} بيتًا`}</Text>
        </View>
      </TapRow>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Button grow pill Icon={ScrollText} label="المنظومة كاملة" onPress={() => goTo('/bayquniyya')} />
        <Button grow pill Icon={Library} label="المصطلحات" onPress={() => goTo('/hadith-terms')} />
      </View>
    </Card>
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
      <ScrollView ref={scroll} onScroll={scrolled} scrollEventThrottle={16} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, gap: 12 }}>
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
          {SAHIH_SLUGS.map((slug, i) => (
            <Card key={slug} palette={palette}>
              <SahihShape book={sahihIndex(slug)} note={i === 0} onOpenBook={() => openBook(slug)} onOpenKitab={kitab => openKitab(slug, kitab)} palette={palette} />
            </Card>
          ))}
          <FortyShape onOpenBook={() => openBook('forty')} palette={palette} />
          <AdhkarBook palette={palette} />
          <BayquniyyaShape palette={palette} />
        </>}
      </ScrollView>
    </View>
  );
}
