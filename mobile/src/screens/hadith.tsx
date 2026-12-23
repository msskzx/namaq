import { NAWAWI } from '@/lib/nawawi';
import { useCallback, useDeferredValue, useMemo, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSwitchIn } from '@/ui/switchIn';
import { useFocusEffect } from 'expo-router';
import { fortyWay, openBab, openBook, openKitab, openSahih, goTo, sahihWay } from '@/lib/ways';
import { searchForty } from '@shared/hadith';
import { placeOf, type SahihHit } from '@shared/sahih';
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
import { sahihIndex, SAHIH_SLUGS, lastRead, useLinkedHadith, useSahihSearch, type LastRead } from '@/lib/sahih';
import { bookState } from '@/lib/books';
import { EnableSahih, SahihShape } from '@/components/Sahih';
import { babWords, openingWords } from '@shared/hadith/reportText';
import type { Passage } from '@shared/bookText';
import Preserved from '@/ui/Preserved';
import OpenButton from '@/ui/OpenButton';
import ZoomOpen from '@/ui/ZoomOpen';
import QuoteBar from '@/ui/QuoteBar';
import TapRow from '@/ui/TapRow';
import NumberGrid from '@/ui/NumberGrid';
import { FortyCard } from '@/components/FortyCard';
import { AdhkarBook } from '@/components/Adhkar';
import Button from '@/ui/Button';
import { Library, ScrollText } from 'lucide-react-native';
import { BAYQUNIYYA } from '@shared/hadith/bayquniyya';

function ContinueCard({ read, palette }: { read: LastRead; palette: Palette }) {
  const book = sahihIndex(read.slug);
  const { hadith } = useLinkedHadith(read.slug, read.n, bookState(read.slug) === 'on');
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

function FortyShape({ title, by, numbers, onOpenBook, tone, palette }: { title: string; by: string; numbers: number[]; onOpenBook: () => void; tone?: string; palette: Palette }) {
  return (
    <Card palette={palette} gap={12}>
      <TapRow role="link" label={title} onPress={onOpenBook}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 24, textAlign: 'right' }}>{title}</Text>
          <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{by}</Text>
        </View>
      </TapRow>
      <NumberGrid numbers={numbers} tone={tone} label={n => fortyCollection().entries.find(entry => entry.n === n)?.heading ?? num(n)} palette={palette}
        wayOf={fortyWay} />
    </Card>
  );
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

function ReportHit({ hit, palette }: { hit: SahihHit; palette: Palette }) {
  const { hadith } = useLinkedHadith(hit.book, hit.n, true);
  return <Hit hit={hit} words={hadith ? openingWords(hit.book, hadith) : undefined} palette={palette} />;
}

function Hit({ hit, words, palette }: { hit: SahihHit; words?: Passage; palette: Palette }) {
  const book = sahihIndex(hit.book);
  const place = placeOf(book, hit.n);
  return (
    <Card palette={palette} pad={[10, 14]} gap={4} accessibilityRole="link" onPress={() => (hit.n ? openSahih(hit.book, hit.n) : hit.bab !== undefined ? openBab(hit.book, hit.kitab, hit.bab) : openKitab(hit.book, hit.kitab))}>
      <Text numberOfLines={1} style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>{hit.n ? `${book.title} ${num(hit.n)}، ${place?.kitab.title ?? ''}` : `${book.title}، ${book.kitabs.find(each => each.n === hit.kitab)?.title ?? ''}`}</Text>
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
  const typed = useDeferredValue(query.trim());
  const { found, missing, reading } = useSahihSearch(typed);
  const forty = useMemo(() => (/[ء-ي]/.test(typed) ? searchForty(fortyCollection().entries, typed) : []), [typed]);
  const [picked, setPicked] = useState<{ typed: string; key: Found } | null>(null);
  const lists = found ? ([
    { key: 'hadith', label: reading || missing.length === SAHIH_SLUGS.length ? 'الأحاديث' : `الأحاديث ${num(found.hadith.length)}`, size: found.hadith.length },
    { key: 'babs', label: `الأبواب ${num(found.babs.length)}`, size: found.babs.length },
    { key: 'forty', label: `الأربعون ${num(forty.length)}`, size: forty.length },
  ] as const).filter(list => list.key === 'hadith' || list.size) : [];
  const list: Found = (picked?.typed === typed ? lists.find(each => each.key === picked.key)?.key : undefined)
    ?? (reading ? 'hadith' : lists.find(each => each.size)?.key ?? 'hadith');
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
              const title = sahihIndex(hit.book).kitabs.find(each => each.n === hit.kitab)?.babs[hit.bab ?? 0]?.title;
              return <Hit key={`b-${hit.book}-${hit.kitab}-${hit.bab}`} hit={hit} words={title ? babWords(hit.book, hit.kitab, title) : undefined} palette={palette} />;
            })}
            {list === 'forty' && forty.slice(0, count).map(entry => <FortyCard key={entry.n} entry={entry} palette={palette} onPress={() => goTo({ pathname: '/hadith-forty', params: { n: String(entry.n) } })} />)}
            {list === 'hadith' && <>
              {found.hadith.slice(0, count).map(hit => <ReportHit key={`h-${hit.book}-${hit.n}`} hit={hit} palette={palette} />)}
              {reading ? <LoadingDots label="يقرأ نص الصحيحين" />
                : !found.hadith.length && missing.length < SAHIH_SLUGS.length && <Empty text="لا حديث فيه هذه الكلمات" palette={palette} />}
              {missing.map(slug => <EnableSahih key={slug} slug={slug} palette={palette} />)}
            </>}
          </Animated.View>
        </> : <>
          {read && <ContinueCard read={read} palette={palette} />}
          {SAHIH_SLUGS.map((slug, i) => (
            <Card key={slug} palette={palette}>
              <SahihShape book={sahihIndex(slug)} note={i === 0} onOpenBook={() => openBook(slug)} onOpenKitab={kitab => openKitab(slug, kitab)} palette={palette} />
            </Card>
          ))}
          <FortyShape title={fortyCollection().books.nawawi.title} by={`${NAWAWI}، ${num(fortyCollection().entries.length)} حديثًا`}
            numbers={fortyCollection().entries.map(entry => entry.n)} onOpenBook={() => openBook('forty')} palette={palette} />
          <AdhkarBook palette={palette} />
          <BayquniyyaShape palette={palette} />
        </>}
      </ScrollView>
    </View>
  );
}
