import { Fragment, useState } from 'react';
import { View, type TextStyle } from 'react-native';
import { ayatCount, num } from '@shared/quran/arabicNumber';
import { BOOKS, orderSource, orderSurahs, type Cite, type OrderAyah, type OrderLinkView, type OrderSurah, type QuoteRun } from '@shared/quran/surahOrder';
import { Text } from '@/ui/Text';
import SourceLine from '@/ui/SourceLine';
import Sheet from '@/ui/Sheet';
import Button from '@/ui/Button';
import { readAyah } from '@/lib/openReader';
import type { Palette } from '@/lib/theme';
import AyahFlow, { AyahWords } from '@/components/quran/text/AyahFlow';
import QuranWords from '@/components/quran/text/QuranWords';
import { ayahCounts, ayahMushafWords } from '@/lib/mushaf';
import IconButton from '@/ui/IconButton';
import Card, { CardWithRow } from '@/ui/Card';
import { FEATURE_ICON } from '@/components/featureIcons';
import { OPENING_ENDS, WHOLE_SURAHS } from '@shared/quran/surahOpenings';
import Ring from '@/ui/Ring';
import QuoteBar from '@/ui/QuoteBar';
import { Tap } from '@/ui/Tap';

let surahs: OrderSurah[] | null = null;
export const orderSurahList = () => (surahs ??= orderSurahs(ayahMushafWords, num));

function Source({ cite, palette }: { cite: Cite; palette: Palette }) {
  const source = [orderSource(cite, num)];
  return <SourceLine named={source} sources={source} palette={palette} />;
}

const quote = (palette: Palette) => ({ color: palette.ink, fontSize: 17, lineHeight: 31, textAlign: 'right' as const, writingDirection: 'rtl' as const });

function BookWords({ runs, palette, style, lines }: { runs: QuoteRun[]; palette: Palette; style?: TextStyle; lines?: number }) {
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
        {ayah.words.map((w, i) => <AyahWords key={i} look={w.shared ? { color: palette.accent } : undefined}>{`${w.text} `}</AyahWords>)}
      </AyahFlow>
    </View>
  );
}

export function LinkWords({ link, palette, barred = false }: { link: OrderLinkView; palette: Palette;
  barred?: boolean }) {
  return (
    <View style={{ gap: 2 }}>
      <BookWords runs={link.runs} palette={palette} />
      {link.pairs.map(([a, b]) => (
        <View key={a.key + b.key} style={barred ? { borderStartWidth: 2, borderColor: palette.rule, paddingStart: 10, marginTop: 6 } : undefined}>
          <PairAyah ayah={a} palette={palette} />
          <PairAyah ayah={b} palette={palette} />
        </View>
      ))}
    </View>
  );
}

export function LinkBlock({ link, palette }: { link: OrderLinkView; palette: Palette }) {
  return (
    <View accessibilityLabel="الصلة بما قبلها" style={{ marginStart: 22, borderStartWidth: 2, borderColor: palette.rule, paddingStart: 14, paddingVertical: 4, gap: 2 }}>
      <LinkWords link={link} palette={palette} />
      <Source cite={link.src} palette={palette} />
    </View>
  );
}

export function SurahBody({ s, palette }: { s: OrderSurah; palette: Palette }) {
  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
        <Text accessibilityRole="header" style={{ color: palette.accent, fontSize: 22, fontWeight: '700' }}>{s.name}</Text>
        <Text style={{ color: palette.muted, fontSize: 14 }}>{num(s.surah)}</Text>
      </View>
      <AyahFlow color={palette.ink} screen menu={s.opening.map(a => `${s.surah}:${a.ayah}`)}>
        {s.opening.map(a => [
          <AyahWords key={a.ayah}>{`${a.text} `}</AyahWords>,
          <AyahWords key={`${a.ayah}-n`} look={{ color: palette.amber }}>{`${num(a.ayah)} `}</AyahWords>,
        ])}
      </AyahFlow>
      <BookWords runs={s.aim.runs} palette={palette} style={{ marginTop: 4, marginBottom: 6 }} />
    </>
  );
}

export function SurahCard({ s, palette }: { s: OrderSurah; palette: Palette }) {
  return (
    <CardWithRow palette={palette} pad={[6, 14]} source={[orderSource(s.aim.src, num)]}
      lead={<IconButton Icon={FEATURE_ICON.mushaf} label={`افتح سورة ${s.name} في المصحف`} onPress={() => readAyah(`${s.surah}:1`)} />}>
      <SurahBody s={s} palette={palette} />
    </CardWithRow>
  );
}

export function SurahSheet({ surah, onClose, palette, top }: { surah: number | null; onClose: () => void; palette: Palette; top?: React.ReactNode }) {
  const s = surah === null ? undefined : orderSurahList().find(each => each.surah === surah);
  return (
    <Sheet open={!!s} onClose={onClose} palette={palette}>
      {top && <View style={{ paddingTop: 8 }}>{top}</View>}
      <View style={{ padding: 16, gap: 12 }}>
        {s && <SurahCard s={s} palette={palette} />}
        <View style={{ alignItems: 'flex-start' }}><Button label="رجوع" onPress={onClose} /></View>
      </View>
    </Sheet>
  );
}

function FlowAyat({ keys, palette }: { keys: string[]; palette: Palette }) {
  return (
    <AyahFlow color={palette.ink} screen menu={keys}>
      {keys.map(key => [
        <AyahWords key={key}>{`${ayahMushafWords(key).join(' ')} `}</AyahWords>,
        <AyahWords key={`${key}-n`} look={{ color: palette.amber }}>{`${num(Number(key.split(':')[1]))} `}</AyahWords>,
      ])}
    </AyahFlow>
  );
}

function FlowHead({ surah, palette }: { surah: number; palette: Palette }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderTopWidth: surah > 1 ? 1 : 0, borderBottomWidth: 1, borderColor: palette.rule, marginVertical: 4 }}>
      <View style={{ flex: 1, alignItems: 'flex-start' }}><Ring palette={palette} size={30}><Text style={{ color: palette.muted, fontSize: 13 }}>{num(surah)}</Text></Ring></View>
      <Text accessibilityRole="header" style={{ color: palette.accent, fontSize: 20, fontWeight: '700', textAlign: 'center' }}>{`سورة ${orderSurahList()[surah - 1].name}`}</Text>
      <View style={{ flex: 1, alignItems: 'flex-end' }}><Text style={{ color: palette.muted, fontSize: 13 }}>{ayatCount(lastOf(surah))}</Text></View>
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
const lastOf = (surah: number) => ayahCounts.get(surah) ?? 1;

function FlowEnds({ surah, palette }: { surah: number; palette: Palette }) {
  const count = lastOf(surah);
  const opening = WHOLE_SURAHS.has(surah) ? count : Math.min(OPENING_ENDS[surah] ?? 1, count);
  const skipped = Math.max(0, count - opening - 1);
  return (
    <Card palette={palette} gap={6}>
      {surah > 1 && <FlowAyat keys={[`${surah - 1}:${lastOf(surah - 1)}`]} palette={palette} />}
      <FlowHead surah={surah} palette={palette} />
      <FlowAyat keys={keysOf(surah, 1, opening)} palette={palette} />
      {skipped > 0 && <SkippedAyat count={skipped} palette={palette} />}
      {opening < count && <FlowAyat keys={[`${surah}:${count}`]} palette={palette} />}
    </Card>
  );
}

const PREVIEW_LINES = 3;
const runChars = (runs: QuoteRun[]) => runs.reduce((sum, run) => sum + ('quran' in run ? run.quran.reduce((n, a) => n + a.words.join(' ').length, 0) : run.text.length), 0);
const LONG_SAYING = 160;

function Saying({ cite, runs, about, palette, children }: { cite: Cite; runs: QuoteRun[]; about: string; palette: Palette; children?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const long = runChars(runs) > LONG_SAYING || !!children;
  const scholar = BOOKS[cite.book].short.split('، ')[0];
  return (
    <QuoteBar palette={palette} tone={palette.rule}
      by={`${scholar}، ${about}`}
      foot={<>
        {long && <Tap onPress={() => setOpen(was => !was)} accessibilityRole="button" aria-expanded={open} style={{ minHeight: 36, justifyContent: 'center' }}>
          <Text style={{ color: palette.accent, fontSize: 14 }}>{open ? 'أقل' : 'المزيد'}</Text>
        </Tap>}
        <Source cite={cite} palette={palette} />
      </>}>
      <Tap disabled={!long} onPress={() => setOpen(was => !was)} accessibilityRole="button" aria-expanded={open}>
        <BookWords runs={runs} palette={palette} lines={long && !open ? PREVIEW_LINES : undefined} />
      </Tap>
      {open && children}
    </QuoteBar>
  );
}

export function SurahSeam({ s, palette }: { s: OrderSurah; palette: Palette }) {
  const before = s.surah > 1 ? orderSurahList()[s.surah - 2] : null;
  return (
    <View style={{ gap: 10 }}>
      <FlowEnds surah={s.surah} palette={palette} />
      <Saying cite={s.aim.src} runs={s.aim.runs} about={`في مقصود سورة ${s.name}`} palette={palette} />
      {s.link && before && <Saying cite={s.link.src} runs={s.link.runs} about={`في الصلة بين ${before.name} و${s.name}`} palette={palette}>{s.link.pairs.map(([a, b]) => <View key={a.key + b.key}><PairAyah ayah={a} palette={palette} /><PairAyah ayah={b} palette={palette} /></View>)}</Saying>}
    </View>
  );
}
