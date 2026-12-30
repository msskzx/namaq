import { useDeferredValue, useMemo, useState } from 'react';
import { FlatList, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { holdsNumber, plainText, type SahihBab, type SahihHadith, type SahihIndex, type SahihKitab } from '@shared/sahih';
import { num } from '@shared/quran/arabicNumber';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import { Text } from '@/ui/Text';
import TopBar from '@/ui/TopBar';
import Pager from '@/ui/Pager';
import Steps, { stepKey } from '@/ui/Steps';
import { SharedCard } from '@/ui/CardShare';
import Ring from '@/ui/Ring';
import TapRow from '@/ui/TapRow';
import Button, { BUTTON_SIDE } from '@/ui/Button';
import OpenButton from '@/ui/OpenButton';
import PrevNext from '@/ui/PrevNext';
import Chip from '@/ui/Chip';
import { CardWithRow } from '@/ui/Card';
import { CutWindow } from '@/ui/FadeCut';
import Empty from '@/ui/Empty';
import LoadingDots from '@/ui/LoadingDots';
import { usePalette, type Palette } from '@/lib/theme';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { goTo, openBab, openSahih, replaceInTab } from '@/lib/ways';
import { sahihIndex, isSahihSlug, rememberOpened, useSahihSection } from '@/lib/sahih';
import { hasDetails } from '@/lib/sahihMore';
import { setCompact } from '@/lib/chrome';
import { gestureDone } from '@/lib/moveHints';
import { useMoveHint } from '@/lib/hooks/useMoveHint';
import MoveHint from '@/components/MoveHint';
import { SahihHadithView, SahihShareHead } from '@/components/Sahih';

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
        <Ring tone={palette.rule} size={32} palette={palette}><Text style={{ color: palette.muted, fontSize: 14 }}>{bab.title ? num(babNumber(kitab, at)) : ''}</Text></Ring>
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
            {`${num(headed)} ${headed > 10 ? 'بابًا' : headed > 2 ? 'أبواب' : headed === 2 ? 'بابان' : 'باب'}${kitab.from ? `، الأحاديث ${num(kitab.from)}–${num(kitab.to)}` : ''}`}
          </Text>
          {book.headingsBy === 'nawawi' && <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>تراجم الأبواب من وضع النووي، كما في طبعة عبد الباقي.</Text>}
        </View>}
        ListEmptyComponent={<Empty text="لا باب فيه هذه الكلمات" palette={palette} />}
        ItemSeparatorComponent={() => <View style={{ height: 1, backgroundColor: palette.rule, opacity: 0.4 }} />}
        renderItem={({ item: at }) => <BabRow book={book} kitab={kitab} at={at} palette={palette} />} />
    </PicturePage>
  );
}

const SAID_LINES = 3;
const LINE = 32;

function BabSaid({ book, said, palette }: { book: SahihIndex; said: string; palette: Palette }) {
  const [whole, setWhole] = useState(false);
  const [tall, setTall] = useState(0);
  const cut = tall > SAID_LINES * LINE + 1;
  const Chevron = whole ? ChevronUp : ChevronDown;
  const by = book.headingsBy === 'author' ? 'ترجمة البخاري للباب' : 'ما قبل أحاديث الباب';
  return (
    <CardWithRow uncapped={whole ? 'opened' : 'short'} palette={palette} gap={6} {...(cut ? { onPress: () => setWhole(was => !was), accessibilityState: { expanded: whole }, accessibilityLabel: `${by}، ${whole ? 'اطوِها' : 'افتحها كاملة'}` } : {})}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Text style={{ flex: 1, color: palette.amber, fontSize: 14, textAlign: 'right' }}>{by}</Text>
        {cut ? <Chevron size={18} color={palette.muted} /> : null}
      </View>
      <CutWindow most={whole ? tall : SAID_LINES * LINE} fade={LINE} palette={palette} onTall={setTall}>
        <Text style={{ color: palette.muted, fontSize: 17, lineHeight: LINE, textAlign: 'right' }}>{said}</Text>
      </CutWindow>
    </CardWithRow>
  );
}

function BabHead({ book, kitab, at, said, empty, palette }: { book: SahihIndex; kitab: SahihKitab; at: number; said: string; empty: boolean; palette: Palette }) {
  const bab = kitab.babs[at];
  const headed = kitab.babs.filter(each => each.title).length;
  return <>
    <PageHead art={book.slug} title={book.title} palette={palette} />
    <View style={{ flexDirection: 'row', marginRight: -BUTTON_SIDE }}>
      <Button variant="plain" label={`${kitab.title}${bab.title ? `، الباب ${num(babNumber(kitab, at))} من ${num(headed)}` : ''}`} onPress={() => replaceInTab({ pathname: '/hadith-kitab', params: { book: book.slug, kitab: String(kitab.n) } })} />
    </View>
    {bab.opening && <Text style={{ color: palette.ink, fontSize: 22, lineHeight: 40, textAlign: 'right' }}>{bab.opening}</Text>}
    <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 24, lineHeight: 42, textAlign: 'right' }}>{bab.title || 'في أول الكتاب، قبل أول باب'}</Text>
    {book.headingsBy === 'nawawi' && bab.title !== '' && <View style={{ flexDirection: 'row' }}><Chip label="تبويب النووي" on={false} small role="text" palette={palette} /></View>}
    {said !== '' && <BabSaid book={book} said={said} palette={palette} />}
    {empty && <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>لم يسند في هذا الباب حديثًا</Text>}
  </>;
}

function HadithStep({ book, hadith, place, count, palette }: { book: SahihIndex; hadith: SahihHadith; place: number; count: number; palette: Palette }) {
  const name = `${book.title} ${num(hadith.n)}`;
  return <>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Text style={{ flex: 1, color: palette.ink, fontSize: 15, textAlign: 'right' }}>{`الحديث ${[hadith.n, ...(hadith.also ?? [])].map(n => num(n)).join(' - ')}`}</Text>
      <Text style={{ color: palette.muted, fontSize: 14 }}>{count > 1 ? `${num(place + 1)} من ${num(count)} في هذا الباب` : 'حديث الباب الوحيد'}</Text>
    </View>
    <SharedCard uncapped="home" palette={palette} lead={hasDetails(book.slug, hadith) ? <OpenButton what="التفاصيل" label={`افتح تفاصيل ${name}`} onPress={() => openSahih(book.slug, hadith.n)} /> : undefined}
      shareLabel={`شارك ${name}`} saves={{ kind: book.slug, item: String(hadith.n), text: name }} shareHead={<SahihShareHead book={book} hadith={hadith} palette={palette} />}>
      <SahihHadithView book={book} hadith={hadith} palette={palette} />
    </SharedCard>
  </>;
}

function BabPage({ book, kitab, at, n, open, pages, onBab, onStep, onEnd, palette }: { book: SahihIndex; kitab: SahihKitab; at: number; n?: number; open: boolean; pages: ReturnType<typeof usePicturePage>['pages']; onBab: (at: number) => void; onStep: (step: number, turned: boolean) => void; onEnd: (last: boolean) => void; palette: Palette }) {
  const section = useSahihSection(book.slug, kitab.n, at);
  if (!section) return <LoadingDots fill />;
  const { hadith } = section;
  const last = Math.max(0, hadith.length - 1);
  return (
    <Steps keys={hadith.length ? hadith.map(each => each.n) : ['none']} of={String(at)} open={open} pages={pages} palette={palette} next="الحديث التالي في هذا الباب"
      start={n === undefined ? 0 : Math.max(0, hadith.findIndex(each => holdsNumber(each, n)))}
      onStep={(step, turned) => { if (hadith[step]) rememberOpened(book.slug, hadith[step].n); onStep(step, turned); }} onEnd={step => onEnd(step === last)}
      renderStep={i => <>
        {i === 0 ? <BabHead book={book} kitab={kitab} at={at} said={section.said ?? ''} empty={!hadith.length} palette={palette} />
          : <Text numberOfLines={1} style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{kitab.babs[at].title}</Text>}
        {hadith[i] && <HadithStep book={book} hadith={hadith[i]} place={i} count={hadith.length} palette={palette} />}
        {i === last && <PrevNext before={kitab.babs[at - 1] && { name: 'الباب السابق', label: kitab.babs[at - 1].title || 'أول الكتاب', onPress: () => onBab(at - 1) }}
          after={kitab.babs[at + 1] && { name: 'الباب التالي', label: kitab.babs[at + 1].title, onPress: () => onBab(at + 1) }} />}
      </>} />
  );
}

function BabPages({ book, kitab, first, n }: { book: SahihIndex; kitab: SahihKitab; first: number; n?: number }) {
  const [at, setAt] = useState(first);
  const [step, setStep] = useState(0);
  const { palette, pages, atHead } = usePicturePage(book.slug, stepKey(step, String(at)));
  const hint = useMoveHint();
  const back = () => (router.canGoBack() ? router.back() : goTo('/hadith'));
  const turn = (to: number) => { gestureDone('babNext'); setCompact(false); setAt(to); };
  const stepped = (to: number, turned: boolean) => {
    if (turned) gestureDone('babDown');
    setStep(to);
  };
  return (
    <PicturePage palette={palette} atHead={atHead && step === 0}>
      <TopBar back={back} />
      <Pager data={kitab.babs.map((_, i) => i)} index={at} onIndex={turn} keyOf={String}
        renderPage={each => <BabPage book={book} kitab={kitab} at={each} n={each === first ? n : undefined} open={each === at} pages={pages} onBab={turn} onStep={stepped} onEnd={last => hint.ask(last ? 'babNext' : 'babDown')} palette={palette} />} />
      <MoveHint hint={hint} />
    </PicturePage>
  );
}

export default function HadithKitabScreen() {
  const palette = usePalette();
  const { book: slug = '', kitab: n = '', bab: at, n: hadith } = useLocalSearchParams<{ book?: string; kitab?: string; bab?: string; n?: string }>();
  const book = isSahihSlug(slug) ? sahihIndex(slug) : undefined;
  const kitab = book?.kitabs.find(each => each.n === Number(n));
  const back = () => (router.canGoBack() ? router.back() : goTo('/hadith'));
  if (!book || !kitab) return <View style={{ flex: 1, backgroundColor: palette.paper }}><TopBar back={back} /></View>;
  if (at !== undefined && kitab.babs[Number(at)]) return <BabPages key={`${slug}-${n}-${at}-${hadith}`} book={book} kitab={kitab} first={Number(at)} n={hadith ? Number(hadith) : undefined} />;
  return <KitabIndex book={book} kitab={kitab} />;
}
