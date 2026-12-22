import { Fragment } from 'react';
import { ScrollView, View, type TextStyle } from 'react-native';
import { ayatCount, num } from '@shared/quran/arabicNumber';
import { orderSource, orderSurahs, type Cite, type OrderAyah, type OrderLinkView, type OrderSurah, type QuoteRun } from '@shared/quran/surahOrder';
import { Text } from '@/ui/Text';
import SourceLine from '@/ui/SourceLine';
import Sheet from '@/ui/Sheet';
import Button from '@/ui/Button';
import type { Palette } from '@/lib/theme';
import AyahFlow, { AyahWords } from '@/components/quran/text/AyahFlow';
import QuranWords from '@/components/quran/text/QuranWords';
import { ayahCounts, ayahMushafWords } from '@/lib/mushaf';
import Card from '@/ui/Card';
import Ring from '@/ui/Ring';
import QuoteBar from '@/ui/QuoteBar';
import Fold, { FOLD_OVER } from '@/ui/Fold';
import PostHead from '@/ui/PostHead';
import OpenPart from '@/ui/OpenPart';
import { Link2, Target } from 'lucide-react-native';
import { SurahListRow } from './AyahListRow';
import { SURAHS } from '@shared/quran/ayatList';

let surahs: OrderSurah[] | null = null;
export const orderSurahList = () => (surahs ??= orderSurahs(ayahMushafWords, num));

function Source({ cite, palette }: { cite: Cite; palette: Palette }) {
  const source = [orderSource(cite, num)];
  return <SourceLine named={source} sources={source} palette={palette} />;
}

const quote = (palette: Palette) => ({ color: palette.ink, fontSize: 17, lineHeight: 31, textAlign: 'right' as const, writingDirection: 'rtl' as const });

export function BookWords({ runs, palette, style, lines }: { runs: QuoteRun[]; palette: Palette; style?: TextStyle; lines?: number }) {
  return (
    <Text numberOfLines={lines} style={[quote(palette), style]}>
      «{runs.map((run, i) => ('quran' in run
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
      <AyahFlow color={palette.ink} screen menu={ayah.key} style={{ flex: 1 }}>
        {ayah.words.map((w, i) => <AyahWords key={i} place={{ key: ayah.key, word: i }} lit={!!w.shared}>{`${w.text} `}</AyahWords>)}
      </AyahFlow>
    </View>
  );
}

export function LinkWords({ link, palette, barred = false, onOpen, hint }: { link: OrderLinkView; palette: Palette;
  barred?: boolean; onOpen?: () => void; hint?: string }) {
  const tappable = (part: React.ReactNode) => (onOpen ? <OpenPart onPress={onOpen} hint={hint ?? 'يفتح ترتيب السور'}>{part}</OpenPart> : part);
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
    <Sheet open={!!s} onClose={onClose} palette={palette} tall>
      {top && <View style={{ paddingTop: 8 }}>{top}</View>}
      <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ padding: 16, gap: 12 }}>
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
  return (
    <AyahFlow color={color} screen menu={keys}>
      {keys.map(key => [
        ...ayahMushafWords(key).map((word, i) => <AyahWords key={`${key}/${i}`} place={{ key, word: i }}>{`${word} `}</AyahWords>),
        <AyahWords key={`${key}-n`} look={{ color: palette.amber }}>{`${num(Number(key.split(':')[1]))} `}</AyahWords>,
      ])}
    </AyahFlow>
  );
}

function FlowHead({ surah, joined, palette, hint }: { surah: number; joined: boolean; palette: Palette; hint: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderTopWidth: joined ? 1 : 0, borderBottomWidth: 1, borderColor: palette.rule, marginVertical: 4 }}>
      <View style={{ flex: 1, alignItems: 'flex-start' }}>{!hint && <Ring palette={palette} size={30}><Text style={{ color: palette.muted, fontSize: 13 }}>{num(surah)}</Text></Ring>}</View>
      <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 20, fontWeight: '700', textAlign: 'center' }}>{`سورة ${orderSurahList()[surah - 1].name}`}</Text>
      <View style={{ flex: 1, alignItems: 'flex-end' }}><Text style={{ color: palette.muted, fontSize: 13 }}>{ayatCount(lastOf(surah))}</Text></View>
    </View>
  );
}

function EndingHead({ surah, palette, hint }: { surah: number; palette: Palette; hint: boolean }) {
  if (hint) return <Text style={{ color: palette.muted, fontSize: 15, paddingBottom: 6, borderBottomWidth: 1, borderStyle: 'dashed', borderColor: palette.rule }}>آخر السورة التي قبلها</Text>;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingBottom: 6, borderBottomWidth: 1, borderStyle: 'dashed', borderColor: palette.rule }}>
      <Ring palette={palette} size={24}><Text style={{ color: palette.muted, fontSize: 11 }}>{num(surah)}</Text></Ring>
      <Text style={{ color: palette.muted, fontSize: 15, flex: 1 }}>{`سورة ${orderSurahList()[surah - 1].name}`}</Text>
      <Text style={{ color: palette.muted, fontSize: 13 }}>{`آية ${num(lastOf(surah))}`}</Text>
    </View>
  );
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

const keysOf = (surah: number, from: number, to: number) => Array.from({ length: to - from + 1 }, (_, at) => `${surah}:${from + at}`);
const lastOf = (surah: number) => ayahCounts.get(surah)!;

export function SurahCard({ surah, palette, joined = true, hint = false }: { surah: number; palette: Palette; joined?: boolean; hint?: boolean }) {
  const count = lastOf(surah);
  const opening = orderSurahList()[surah - 1].opening.length;
  const skipped = Math.max(0, count - opening - 1);
  return (
    <Card uncapped="later" palette={palette} gap={6}>
      {joined && surah > 1 && <EndingHead surah={surah - 1} palette={palette} hint={hint} />}
      {joined && surah > 1 && <FlowAyat keys={[`${surah - 1}:${lastOf(surah - 1)}`]} palette={palette} color={palette.muted} />}
      <FlowHead surah={surah} joined={joined && surah > 1} palette={palette} hint={hint} />
      <FlowAyat keys={keysOf(surah, 1, opening)} palette={palette} />
      {skipped > 0 && <SkippedAyat count={skipped} palette={palette} />}
      {opening < count && <FlowAyat keys={[`${surah}:${count}`]} palette={palette} />}
      {hint && surah < 114 && <Text style={{ color: palette.muted, fontSize: 15, paddingTop: 6, borderTopWidth: 1, borderStyle: 'dashed', borderColor: palette.rule }}>أول السورة التي بعدها</Text>}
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

export function OrderList({ shown, palette }: { shown: OrderSurah[]; palette: Palette }) {
  return shown.map(s => <SurahSeam key={s.surah} s={s} palette={palette} />);
}
