import { useDeferredValue, useMemo, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { FlatList, ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { plainText, type SahihBab, type SahihHadith, type SahihIndex, type SahihKitab } from '@shared/sahih';
import { num } from '@shared/quran/arabicNumber';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import { Text } from '@/ui/Text';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import Pager from '@/ui/Pager';
import { SharedCard } from '@/ui/CardShare';
import Ring from '@/ui/Ring';
import TapRow from '@/ui/TapRow';
import Button, { BUTTON_SIDE } from '@/ui/Button';
import OpenButton from '@/ui/OpenButton';
import PrevNext from '@/ui/PrevNext';
import FadeCut from '@/ui/FadeCut';
import Empty from '@/ui/Empty';
import LoadingDots from '@/ui/LoadingDots';
import { usePalette, type Palette } from '@/lib/theme';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { goTo, openBab, openSahih, replaceInTab } from '@/lib/ways';
import { sahihIndex, isSahihSlug, useSahihSection } from '@/lib/sahih';
import { hasDetails } from '@/lib/sahihMore';
import { stepStops, type Stretch } from '@/lib/stepStops';
import { SahihHadithView } from '@/components/Sahih';

const babNumber = (kitab: SahihKitab, at: number) => kitab.babs.slice(0, at + 1).filter(bab => bab.title).length;

function hadithLine(bab: SahihBab) {
  if (!bab.from) return 'ترجمة بلا حديث مسند';
  const count = bab.to - bab.from + 1;
  if (count === 1) return `حديث ${num(bab.from)}`;
  return `${count === 2 ? 'حديثان' : `${num(count)} ${count <= 10 ? 'أحاديث' : 'حديثًا'}`} ${num(bab.from)}–${num(bab.to)}`;
}

function BabRow({ book, kitab, at, palette }: { book: SahihIndex; kitab: SahihKitab; at: number; palette: Palette }) {
  const bab = kitab.babs[at];
  const title = bab.title || 'في أول الكتاب، قبل أول باب';
  return (
    <TapRow role="link" label={title} onPress={() => openBab(book.slug, kitab.n, at)} style={{ gap: 12, paddingVertical: 10 }}>
      <View style={{ marginTop: 3 }}>
        <Ring tone={palette.rule} size={32} palette={palette}><Text style={{ color: palette.muted, fontSize: 14 }}>{bab.title ? num(babNumber(kitab, at)) : '·'}</Text></Ring>
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: bab.title ? palette.ink : palette.muted, fontSize: 18, lineHeight: 31, textAlign: 'right' }}>{title}</Text>
        <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{hadithLine(bab)}</Text>
      </View>
    </TapRow>
  );
}

function KitabIndex({ book, kitab }: { book: SahihIndex; kitab: SahihKitab }) {
  const { palette, onScroll, atHead } = usePicturePage(book.slug);
  const bottom = useTabBarSpace();
  const [query, setQuery] = useState('');
  const typed = useDeferredValue(query.trim());
  const shown = useMemo(() => {
    const words = plainText(typed).split(' ').filter(Boolean);
    return kitab.babs.map((_, at) => at).filter(at => words.every(word => plainText(kitab.babs[at].title).includes(word)));
  }, [kitab, typed]);
  const back = () => (router.canGoBack() ? router.back() : goTo('/hadith'));
  const headed = kitab.babs.filter(bab => bab.title).length;
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} search={{ value: query, onChangeText: setQuery, placeholder: `ابحث في أبواب ${kitab.title}`, label: `ابحث في أبواب ${kitab.title}` }} />
      <FlatList data={shown} onScroll={onScroll} scrollEventThrottle={16} initialNumToRender={16} windowSize={9}
        keyExtractor={at => String(at)}
        contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom }}
        ListHeaderComponent={<View style={{ gap: 6, marginBottom: 6 }}>
          <PageHead art={book.slug} title={book.title} sub={`الكتاب ${num(kitab.n)}`} palette={palette} />
          {kitab.opening && <Text style={{ color: palette.ink, fontSize: 22, lineHeight: 40, textAlign: 'right' }}>{kitab.opening}</Text>}
          <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 26, lineHeight: 44, textAlign: 'right' }}>{kitab.title}</Text>
          <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>
            {`${num(headed)} ${headed > 10 ? 'بابًا' : headed > 2 ? 'أبواب' : headed === 2 ? 'بابان' : 'باب'}${kitab.from ? ` · الأحاديث ${num(kitab.from)}–${num(kitab.to)}` : ''}`}
          </Text>
          {book.headingsBy === 'nawawi' && <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>تراجم الأبواب من وضع النووي، كما في طبعة عبد الباقي.</Text>}
        </View>}
        ListEmptyComponent={<Empty text="لا باب فيه هذه الكلمات" palette={palette} />}
        ItemSeparatorComponent={() => <View style={{ height: 1, backgroundColor: palette.rule, opacity: 0.4 }} />}
        renderItem={({ item: at }) => <BabRow book={book} kitab={kitab} at={at} palette={palette} />} />
    </PicturePage>
  );
}

const LINE = 36;

function BabStep({ book, kitab, at, hadith, place, count, height, head, foot, palette }: { book: SahihIndex; kitab: SahihKitab; at: number; hadith?: SahihHadith; place: number; count: number; height: number; head: ReactNode; foot: ReactNode; palette: Palette }) {
  const top = useTopBarSpace();
  const bottom = useTabBarSpace();
  const where = count > 1 ? `${num(place + 1)} من ${num(count)} في هذا الباب` : 'حديث الباب الوحيد';
  return (
    <View style={{ minHeight: height, paddingHorizontal: 16, paddingTop: place === 0 ? 0 : top, paddingBottom: bottom, gap: 12 }}>
      {place === 0 ? head : <Text numberOfLines={1} style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{kitab.babs[at].title}</Text>}
      {hadith && <>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Text style={{ flex: 1, color: palette.ink, fontSize: 15, textAlign: 'right' }}>{`الحديث ${[hadith.n, ...(hadith.also ?? [])].map(n => num(n)).join(' - ')}`}</Text>
          <Text style={{ color: palette.muted, fontSize: 14 }}>{where}</Text>
        </View>
        <SharedCard uncapped="home" palette={palette} lead={hasDetails(book.slug, hadith) ? <OpenButton what="التفاصيل" label={`افتح تفاصيل ${book.title} ${num(hadith.n)}`} onPress={() => openSahih(book.slug, hadith.n)} /> : undefined}
          shareLabel={`شارك ${book.title} ${num(hadith.n)}`} saves={{ kind: book.slug, item: String(hadith.n), text: `${book.title} ${num(hadith.n)}` }}>
          <SahihHadithView book={book} hadith={hadith} palette={palette} />
        </SharedCard>
      </>}
      <View style={{ flex: 1 }} />
      {foot}
    </View>
  );
}

function BabPage({ book, kitab, at, height, onBab }: { book: SahihIndex; kitab: SahihKitab; at: number; height: number; onBab: (at: number) => void }) {
  const { palette, onScroll } = usePicturePage(book.slug);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [placed, setPlaced] = useState<Stretch[]>([]);
  const section = useSahihSection(book.slug, kitab.n, at);
  const bab = kitab.babs[at];
  const said = section?.said ?? '';
  const hadith = section?.hadith ?? [];
  const steps: (SahihHadith | undefined)[] = hadith.length ? hadith : [undefined];
  const head = <>
    <PageHead art={book.slug} title={book.title} palette={palette} />
    <View style={{ flexDirection: 'row', marginRight: -BUTTON_SIDE }}><Button variant="plain" label={kitab.title} onPress={() => replaceInTab({ pathname: '/hadith-kitab', params: { book: book.slug, kitab: String(kitab.n) } })} /></View>
    <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 24, lineHeight: 42, textAlign: 'right' }}>{bab.title || 'في أول الكتاب، قبل أول باب'}</Text>
    {said ? <FadeCut lines={3} lineHeight={LINE} palette={palette}><Text style={{ color: palette.muted, fontSize: 17, lineHeight: LINE, textAlign: 'right' }}>{said}</Text></FadeCut> : null}
  </>;
  return (
    <ScrollView ref={scroll} style={{ height }} onScroll={onScroll} scrollEventThrottle={16} snapToOffsets={placed.filter(Boolean).length === steps.length ? stepStops(placed, height, 2 * LINE) : undefined} disableIntervalMomentum decelerationRate="fast">
      {!section ? <LoadingDots /> : steps.map((each, i) => (
        <View key={each?.n ?? 'none'} onLayout={event => { const { y: top, height: tall } = event.nativeEvent.layout; setPlaced(was => { const now = [...was]; now[i] = { top, height: tall }; return now; }); }}>
          <BabStep book={book} kitab={kitab} at={at} hadith={each} place={i} count={hadith.length} height={height} head={head} palette={palette}
            foot={<PrevNext before={kitab.babs[at - 1] && { name: 'الباب السابق', label: kitab.babs[at - 1].title || 'أول الكتاب', onPress: () => onBab(at - 1) }}
              below={i + 1 < steps.length ? { name: 'الحديث التالي', label: 'الحديث التالي في هذا الباب', onPress: () => scroll.current?.scrollTo({ y: placed[i + 1].top, animated: true }) } : undefined}
              after={kitab.babs[at + 1] && { name: 'الباب التالي', label: kitab.babs[at + 1].title, onPress: () => onBab(at + 1) }} />} />
        </View>
      ))}
    </ScrollView>
  );
}

function BabPages({ book, kitab, first }: { book: SahihIndex; kitab: SahihKitab; first: number }) {
  const { palette, atHead } = usePicturePage(book.slug);
  const [at, setAt] = useState(first);
  const back = () => (router.canGoBack() ? router.back() : goTo('/hadith'));
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} />
      <Pager data={kitab.babs.map((_, i) => i)} index={at} onIndex={setAt} keyOf={String}
        renderPage={(each, size) => <BabPage book={book} kitab={kitab} at={each} height={size.height} onBab={setAt} />} />
    </PicturePage>
  );
}

export default function HadithKitabScreen() {
  const palette = usePalette();
  const { book: slug = '', kitab: n = '', bab: at } = useLocalSearchParams<{ book?: string; kitab?: string; bab?: string }>();
  const book = isSahihSlug(slug) ? sahihIndex(slug) : undefined;
  const kitab = book?.kitabs.find(each => each.n === Number(n));
  const back = () => (router.canGoBack() ? router.back() : goTo('/hadith'));
  if (!book || !kitab) return <View style={{ flex: 1, backgroundColor: palette.paper }}><TopBar back={back} /></View>;
  if (at !== undefined && kitab.babs[Number(at)]) return <BabPages book={book} kitab={kitab} first={Number(at)} />;
  return <KitabIndex book={book} kitab={kitab} />;
}
