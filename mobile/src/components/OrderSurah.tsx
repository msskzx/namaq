import { Fragment, useContext } from 'react';
import { ScrollView, View, type TextStyle } from 'react-native';
import { ayatCount, num } from '@shared/quran/arabicNumber';
import { orderSource, orderSurahs, type Cite, type OrderAyah, type OrderLinkView, type OrderSurah, type QuoteRun } from '@shared/quran/surahOrder';
import { Text } from '@/ui/Text';
import SourceLine from '@/ui/SourceLine';
import Sheet from '@/ui/Sheet';
import Button from '@/ui/Button';
import { PAGE_GUTTER, type Palette } from '@/lib/theme';
import AyahFlow, { AyahWords } from '@/components/quran/text/AyahFlow';
import { PlaceBand, SurahBand } from '@/components/quran/text/AyahPlace';
import { CopyPlace } from '@/components/quran/text/CopyAyat';
import { CopyWords } from '@/ui/copySlot';
import QuranWords from '@/components/quran/text/QuranWords';
import { ayahCounts, ayahMushafWords } from '@/lib/mushaf';
import { OpenCards } from '@/ui/cardContext';
import Card, { CARD_PAD } from '@/ui/Card';
import QuoteBar from '@/ui/QuoteBar';
import Folded from '@/ui/Folded';
import Fold, { FOLD_OVER } from '@/ui/Fold';
import PostHead from '@/ui/PostHead';
import OpenPart from '@/ui/OpenPart';
import { Link2, Target } from 'lucide-react-native';
import { SurahListRow } from './AyahListRow';
import { SURAHS } from '@shared/quran/ayatList';
import { unvowelled } from '@shared/tarajimGroups';

let surahs: OrderSurah[] | null = null;
export const orderSurahList = () => (surahs ??= orderSurahs(ayahMushafWords, num));

function Source({ cite, palette }: { cite: Cite; palette: Palette }) {
  const source = [orderSource(cite, num)];
  return <SourceLine named={source} sources={source} palette={palette} />;
}

const quote = (palette: Palette) => ({ color: palette.ink, fontSize: 17, lineHeight: 31, textAlign: 'right' as const, writingDirection: 'rtl' as const });

const runWords = (run: QuoteRun) => ('quran' in run
  ? `﴿${run.quran.map(a => `${a.words.join(' ')}${a.end ? ` ${num(Number(a.key.split(':')[1]))} ` : ''}`).join('').trim()}﴾` : run.text);

export function BookWords({ runs, palette, style, lines }: { runs: QuoteRun[]; palette: Palette; style?: TextStyle; lines?: number }) {
  return (
    <Text numberOfLines={lines} style={[quote(palette), style]}>
      <CopyWords>{runs.map(runWords).join('')}</CopyWords>«{runs.map((run, i) => ('quran' in run
        ? <QuranWords key={i}>{'﴿'}{run.quran.map(a => (
          <Fragment key={a.key}>{a.words.join(' ')}{a.end && <Text style={{ color: palette.amber }}>{` ${num(Number(a.key.split(':')[1]))} `}</Text>}</Fragment>))}{'﴾'}</QuranWords>
        : run.text))}»
    </Text>
  );
}

function PairAyah({ ayah, palette }: { ayah: OrderAyah; palette: Palette }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
      <Text style={{ color: palette.muted, fontSize: 13, minWidth: 64 }}>{ayah.place}</Text>
      <CopyPlace keys={[ayah.key]} />
      <AyahFlow color={palette.ink} screen menu={ayah.key} style={{ flex: 1 }}>
        {ayah.words.map((w, i) => <AyahWords key={i} place={{ key: ayah.key, word: i }} lit={!!w.shared}>{`${w.text} `}</AyahWords>)}
      </AyahFlow>
    </View>
  );
}

export function LinkWords({ link, palette, barred = false, onOpen, hint }: { link: OrderLinkView; palette: Palette;
  barred?: boolean; onOpen?: () => void; hint?: string }) {
  const tappable = (part: React.ReactNode) => (onOpen ? <OpenPart onPress={onOpen} hint={hint ?? 'يفتح الصلة بين السور'}>{part}</OpenPart> : part);
  return (
    <View style={{ gap: 2 }}>
      {tappable(<BookWords runs={link.runs} palette={palette} />)}
      {link.pairs.map(([a, b]) => (
        <View key={a.key + b.key} style={barred ? { borderStartWidth: 2, borderColor: palette.rule, paddingStart: 10, marginTop: 6 } : undefined}>
          {tappable(<><PairAyah ayah={a} palette={palette} /><PairAyah ayah={b} palette={palette} /></>)}
        </View>
      ))}
    </View>
  );
}

export function SurahSheet({ surah, onClose, palette, top, hint = false, index = [] }: { surah: number | null; onClose: () => void; palette: Palette; top?: React.ReactNode; hint?: boolean;
  index?: readonly number[] }) {
  const s = surah === null ? undefined : orderSurahList().find(each => each.surah === surah);
  return (
    <Sheet open={!!s} onClose={onClose} palette={palette} tall title={hint ? 'تلميح' : s && `سورة ${s.name}`}>
      {top && <View style={{ paddingTop: 8 }}>{top}</View>}
      <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16, gap: 12 }}>
        {s && hint && <SurahCard surah={s.surah} palette={palette} hint />}
        {s && hint && index.length > 0 && (
          <View style={{ marginHorizontal: -16, marginTop: 12 }}>
            <Text accessibilityRole="header" style={{ color: palette.muted, fontSize: 15, paddingHorizontal: 16, paddingBottom: 6, textAlign: 'right' }}>فهرس السور</Text>
            {[...index].sort((a, b) => a - b).map(n => <SurahListRow key={n} surah={SURAHS[n - 1]} palette={palette} />)}
          </View>
        )}
        {s && !hint && <SurahCard surah={s.surah} joined={false} palette={palette} />}
        {s && !hint && <Saying cite={s.aim.src} runs={s.aim.runs} head={aimHead(s, palette)} palette={palette} />}
        <View style={{ alignItems: 'flex-start' }}><Button label="رجوع" onPress={onClose} /></View>
      </ScrollView>
    </Sheet>
  );
}

function FlowAyat({ keys, palette, color = palette.ink }: { keys: string[]; palette: Palette; color?: string }) {
  return (<>
    <CopyPlace keys={keys} />
    <AyahFlow color={color} screen menu={keys}>
      {keys.map(key => [
        ...ayahMushafWords(key).map((word, i) => <AyahWords key={`${key}/${i}`} place={{ key, word: i }}>{`${word} `}</AyahWords>),
        <AyahWords key={`${key}-n`} look={{ color: palette.amber }}>{`${num(Number(key.split(':')[1]))} `}</AyahWords>,
      ])}
    </AyahFlow>
  </>);
}

function SkippedAyat({ count, palette }: { count: number; palette: Palette }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 4 }}>
      <View style={{ flex: 1, borderTopWidth: 1, borderStyle: 'dashed', borderColor: palette.rule }} />
      <Text style={{ color: palette.muted, fontSize: 12 }}>{ayatCount(count)}</Text>
      <View style={{ flex: 1, borderTopWidth: 1, borderStyle: 'dashed', borderColor: palette.rule }} />
    </View>
  );
}

const Beside = ({ children, edge, palette }: { children: string; edge: number; palette: Palette }) => (
  <PlaceBand edge={edge} palette={palette}><Text style={{ flex: 1, color: palette.muted, fontSize: 15, paddingHorizontal: edge, paddingVertical: 8, textAlign: 'right' }}>{children}</Text></PlaceBand>
);

const keysOf = (surah: number, from: number, to: number) => Array.from({ length: to - from + 1 }, (_, at) => `${surah}:${from + at}`);
const lastOf = (surah: number) => ayahCounts.get(surah)!;

export function SurahCard({ surah, palette, joined = true, hint = false }: { surah: number; palette: Palette; joined?: boolean; hint?: boolean }) {
  const open = useContext(OpenCards);
  const edge = open ? PAGE_GUTTER : CARD_PAD;
  const count = lastOf(surah);
  const opening = orderSurahList()[surah - 1].opening.length;
  const skipped = Math.max(0, count - opening - 1);
  return (
    <Card uncapped="later" palette={palette} pad={[0, edge]} clip bleed={open} gap={6} style={{ paddingBottom: 10 }}>
      {joined && surah > 1 && (hint ? <Beside edge={edge} palette={palette}>آخر السورة التي قبلها</Beside>
        : <SurahBand surah={surah - 1} says={`آية ${num(lastOf(surah - 1))}`} edge={edge} palette={palette} />)}
      {joined && surah > 1 && <FlowAyat keys={[`${surah - 1}:${lastOf(surah - 1)}`]} palette={palette} color={palette.muted} />}
      <SurahBand surah={surah} says={ayatCount(count)} ring={!hint} edge={edge} palette={palette} />
      <FlowAyat keys={keysOf(surah, 1, opening)} palette={palette} />
      {skipped > 0 && <SkippedAyat count={skipped} palette={palette} />}
      {opening < count && <FlowAyat keys={[`${surah}:${count}`]} palette={palette} />}
      {hint && surah < 114 && <Beside edge={edge} palette={palette}>أول السورة التي بعدها</Beside>}
      {hint && surah < 114 && <FlowAyat keys={[`${surah + 1}:1`]} palette={palette} color={palette.muted} />}
    </Card>
  );
}

const runChars = (runs: QuoteRun[]) => runs.reduce((sum, run) => sum + ('quran' in run ? run.quran.reduce((n, a) => n + a.words.join(' ').length, 0) : run.text.length), 0);

function Saying({ cite, runs, head, palette, children }: { cite: Cite; runs: QuoteRun[]; head: React.ReactNode; palette: Palette; children?: React.ReactNode }) {
  return (
    <View>
      {head}
      <QuoteBar palette={palette} tone={palette.rule} foot={<Source cite={cite} palette={palette} />}>
        <Fold long={runChars(runs) > FOLD_OVER} palette={palette}>{lines => <BookWords runs={runs} palette={palette} lines={lines} />}</Fold>
        {children}
      </QuoteBar>
    </View>
  );
}

const aimHead = (s: OrderSurah, palette: Palette) => <PostHead Icon={Target} title={`مقصود سورة ${s.name}`} palette={palette} />;

export function SurahSeam({ s, palette }: { s: OrderSurah; palette: Palette }) {
  const before = s.surah > 1 ? orderSurahList()[s.surah - 2] : null;
  return (
    <View style={{ gap: 10 }}>
      <SurahCard surah={s.surah} palette={palette} />
      <Saying cite={s.aim.src} runs={s.aim.runs} head={aimHead(s, palette)} palette={palette} />
      {s.link && before && <Saying cite={s.link.src} runs={s.link.runs} head={<PostHead Icon={Link2} title={`الصلة بين ${before.name} و${s.name}`} palette={palette} />} palette={palette}>{s.link.pairs.map(([a, b]) => <View key={a.key + b.key}><PairAyah ayah={a} palette={palette} /><PairAyah ayah={b} palette={palette} /></View>)}</Saying>}
    </View>
  );
}

function TiedAyah({ ayah, edge, palette }: { ayah: OrderAyah; edge: number; palette: Palette }) {
  const [surah, number] = ayah.key.split(':').map(Number);
  return (
    <>
      <SurahBand surah={surah} says={`آية ${num(number)}`} edge={edge} palette={palette} />
      <CopyPlace keys={[ayah.key]} />
      <AyahFlow color={palette.ink} screen menu={ayah.key}>
        {ayah.words.map((word, at) => <AyahWords key={at} place={{ key: ayah.key, word: at }} lit={!!word.shared}>{`${word.text} `}</AyahWords>)}
        <AyahWords look={{ color: palette.amber }}>{`${num(number)} `}</AyahWords>
      </AyahFlow>
    </>
  );
}

export function SurahTie({ s, palette, aims = false }: { s: OrderSurah; palette: Palette; aims?: boolean }) {
  const before = orderSurahList()[s.surah - 2];
  const edge = useContext(OpenCards) ? PAGE_GUTTER : CARD_PAD;
  if (!s.link) return null;
  return (
    <View>
      <PostHead Icon={Link2} title={`${unvowelled(before.name)} و${unvowelled(s.name)}`} palette={palette} />
      {s.link.pairs.length > 0 && <Card uncapped="later" palette={palette} pad={[0, edge]} clip bleed={edge === PAGE_GUTTER} gap={6} style={{ paddingBottom: 10 }}>
        {s.link.pairs.flat().map((ayah, at) => <TiedAyah key={`${at}:${ayah.key}`} ayah={ayah} edge={edge} palette={palette} />)}
      </Card>}
      <Saying cite={s.link.src} runs={s.link.runs} head={null} palette={palette} />
      <Folded credit="مقصود السورتين" startOpen={aims} palette={palette}>
        {[before, s].map(each => <Saying key={each.surah} cite={each.aim.src} runs={each.aim.runs} palette={palette}
          head={<Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 14, marginTop: 6, textAlign: 'right' }}>{unvowelled(each.name)}</Text>} />)}
      </Folded>
    </View>
  );
}

export function OrderList({ shown, palette }: { shown: OrderSurah[]; palette: Palette }) {
  return shown.map(s => <SurahSeam key={s.surah} s={s} palette={palette} />);
}
