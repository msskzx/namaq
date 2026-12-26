import { useDeferredValue, useMemo, useState } from 'react';
import { FlatList, ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { plainText, type SahihBab, type SahihIndex, type SahihKitab } from '@shared/sahih';
import { num } from '@shared/quran/arabicNumber';
import Parted from '@/ui/Parted';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import { Text } from '@/ui/Text';
import TopBar from '@/ui/TopBar';
import Chip from '@/ui/Chip';
import Ring from '@/ui/Ring';
import TapRow from '@/ui/TapRow';
import Button, { BUTTON_SIDE } from '@/ui/Button';
import OpenButton from '@/ui/OpenButton';
import PrevNext from '@/ui/PrevNext';
import { CardWithRow } from '@/ui/Card';
import { CutWindow } from '@/ui/FadeCut';
import Empty from '@/ui/Empty';
import LoadingDots from '@/ui/LoadingDots';
import { usePalette, type Palette } from '@/lib/theme';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { goTo, openBab, replaceInTab } from '@/lib/ways';
import { sahihIndex, isSahihSlug, useSahihSection } from '@/lib/sahih';
import { SahihHadithCard } from '@/components/Sahih';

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

const SAID_LINES = 6;
const SAID_LINE = 32;

function BabPage({ book, kitab, at }: { book: SahihIndex; kitab: SahihKitab; at: number }) {
  const { palette, onScroll, atHead } = usePicturePage(book.slug);
  const bottom = useTabBarSpace();
  const section = useSahihSection(book.slug, kitab.n, at);
  const [whole, setWhole] = useState(false);
  const [tall, setTall] = useState(0);
  const cut = tall > SAID_LINES * SAID_LINE + 1;
  const bab = kitab.babs[at];
  const said = section?.said ?? '';
  const hadith = section?.hadith ?? [];
  const headed = kitab.babs.filter(each => each.title).length;
  const back = () => (router.canGoBack() ? router.back() : goTo('/hadith'));
  const go = (to: number) => replaceInTab({ pathname: '/hadith-kitab', params: { book: book.slug, kitab: String(kitab.n), bab: String(to) } });
  const neighbour = (to: number) => kitab.babs[to] && (kitab.babs[to].title || to === 0) ? to : undefined;
  const before = neighbour(at - 1);
  const after = neighbour(at + 1);
  const saidBy = book.headingsBy === 'author' ? 'ترجمة البخاري للباب' : 'ما قبل أحاديث الباب';
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 12 }}>
        <PageHead art={book.slug} title={book.title} palette={palette} />
        <View style={{ flexDirection: 'row', marginRight: -BUTTON_SIDE }}>
          <Button variant="plain" label={`${kitab.title}${bab.title ? ` · الباب ${num(babNumber(kitab, at))} من ${num(headed)}` : ''}`} onPress={() => replaceInTab({ pathname: '/hadith-kitab', params: { book: book.slug, kitab: String(kitab.n) } })} />
        </View>
        {bab.opening && <Text style={{ color: palette.ink, fontSize: 22, lineHeight: 40, textAlign: 'right' }}>{bab.opening}</Text>}
        <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 26, lineHeight: 44, textAlign: 'right' }}>{bab.title || 'في أول الكتاب، قبل أول باب'}</Text>
        {book.headingsBy === 'nawawi' && bab.title !== '' && <View style={{ flexDirection: 'row' }}><Chip label="تبويب النووي" on={false} small role="text" palette={palette} /></View>}
        {!section ? <LoadingDots /> : <>
          {said !== '' && (
            <CardWithRow uncapped={whole ? 'opened' : 'short'} palette={palette} gap={6} {...(cut ? { onPress: () => setWhole(was => !was), accessibilityState: { expanded: whole }, accessibilityLabel: `${saidBy}، ${whole ? 'اطوِها' : 'افتحها كاملة'}` } : {})}
              lead={cut && !whole ? <OpenButton label={`${saidBy} كاملة`} onPress={() => setWhole(true)} /> : undefined}>
              <Text style={{ color: palette.amber, fontSize: 14, textAlign: 'right' }}>{saidBy}</Text>
              <CutWindow most={whole ? tall : SAID_LINES * SAID_LINE} fade={SAID_LINE} palette={palette} onTall={setTall}>
                <Text style={{ color: palette.muted, fontSize: 17, lineHeight: SAID_LINE, textAlign: 'right' }}>{said}</Text>
              </CutWindow>
            </CardWithRow>
          )}
          <Parted line={said !== ''}><Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 15, textAlign: 'right', marginTop: 4 }}>{hadith.length > 1 ? 'أحاديث الباب' : hadith.length ? 'حديث الباب' : 'لم يسند في هذا الباب حديثًا'}</Text></Parted>
          <View style={{ gap: 12 }}>
            {hadith.map((each, i) => (
              <Parted key={each.n} line={i > 0}><SahihHadithCard book={book.slug} hadith={each} palette={palette} /></Parted>
            ))}
          </View>
        </>}
        <PrevNext before={before !== undefined ? { name: 'افتح الباب السابق', label: kitab.babs[before].title || 'أول الكتاب', onPress: () => go(before) } : undefined}
          after={after !== undefined ? { name: 'افتح الباب التالي', label: kitab.babs[after].title, onPress: () => go(after) } : undefined} />
      </ScrollView>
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
  if (at !== undefined && kitab.babs[Number(at)]) return <BabPage key={at} book={book} kitab={kitab} at={Number(at)} />;
  return <KitabIndex book={book} kitab={kitab} />;
}
