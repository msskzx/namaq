import { Fragment, memo, useMemo, useState } from 'react';
import { View } from 'react-native';
import { pageModel, reciteView } from '@shared/quran/recitePage';
import { ayahSlice, pageEnd, pageTop, rangeSlice, READING_LINES, surahJoin } from '@shared/quran/ayahSlice';
import MushafPageView, { frameInner, frameOuter, PageTurn, SkippedAyat, type Checked, type Touch, type Write } from './MushafPageView';
import { ayahCounts, pageData, pageOfAyah, surahBefore } from '@/lib/mushaf';
import { OPENING_ENDS, WHOLE_SURAHS } from '@shared/quran/surahOpenings';
import type { Palette } from '@/lib/theme';
import { SURAH_TITLES } from '@shared/quran/surahNames';
import { AyahMenuPress, type AyahMenuKeys } from '@/ui/AyahMenuPress';

const PAGE_TEXT_RATIO = 1.5;
const NONE: Readonly<Record<string, unknown>> = {};
const NO_SAVES: ReadonlySet<string> = new Set();
const noTouch = () => {};

export function pageWords(ayah: string): string[] {
  const page = pageOfAyah(ayah);
  if (!page) return [];
  const model = pageModel(pageData(page), surahBefore(page));
  return model.lines.flatMap(line => line?.filter(group => group.word && `${group.surah}:${group.ayah}` === ayah).map(group => group.word) ?? []);
}

function AyahLines({ ayah, menu, palette, write, checked, shown, words = 0, whole = false, gaps, onTouch = noTouch }: { ayah: string; palette: Palette; write: Write | null; checked: Checked | null; shown: boolean;
  menu: AyahMenuKeys;
  onTouch?: (touch: Touch, key: string | null, x: number, y: number, word?: number) => void;
  words?: number;
  whole?: boolean;
  gaps?: number[] }) {
  const [width, setWidth] = useState(0);
  const page = pageOfAyah(ayah);
  const parts = useMemo(() => {
    if (!page) return null;
    const data = pageData(page);
    const model = pageModel(data, surahBefore(page));
    const slice = ayahSlice(model.lines, data.items, ayah);
    if (!slice) return null;
    const previous = slice.before && page > 1 ? { page: page - 1, data: pageData(page - 1), model: pageModel(pageData(page - 1), surahBefore(page - 1)), slice: pageEnd(pageData(page - 1).items) } : null;
    return { data, model, slice, previous };
  }, [ayah, page]);
  const recite = useMemo(() => (parts ? reciteView(parts.model, { start: ayah, ...(gaps?.length ? { gaps } : {}), shown: shown ? ayah : null, words: shown ? 0 : words }) : null), [parts, ayah, shown, words, gaps]);
  if (!page || !parts) return null;
  const height = width * PAGE_TEXT_RATIO;
  return (
    <AyahMenuPress menu={menu}>
    <View onLayout={event => setWidth(event.nativeEvent.layout.width)}>
      {width > 0 && parts.previous && (
        <MushafPageView page={parts.previous.page} data={parts.previous.data} model={parts.previous.model} palette={palette} width={width} height={height}
          top={surahBefore(parts.previous.page)} names={SURAH_TITLES} forgot={NONE} saved={NO_SAVES} onTouch={onTouch} slice={parts.previous.slice} />
      )}
      {width > 0 && (
        <MushafPageView page={page} data={parts.data} model={parts.model} palette={palette} width={width} height={height} top={surahBefore(page)}
          names={SURAH_TITLES} recite={whole ? undefined : recite} forgot={NONE} saved={NO_SAVES} onTouch={onTouch} write={shown ? null : write} checked={shown ? checked : null} slice={parts.slice} />
      )}
    </View>
    </AyahMenuPress>
  );
}

export default memo(AyahLines);

export const PAGE_LINES = 15;

export const PageTop = memo(function PageTop({ page, palette, lines = READING_LINES }: { page: number; palette: Palette; lines?: number }) {
  const [width, setWidth] = useState(0);
  const parts = useMemo(() => {
    const data = pageData(page);
    return { data, model: pageModel(data, surahBefore(page)), slice: pageTop(data.items, lines) };
  }, [page, lines]);
  return (
    <View onLayout={event => setWidth(event.nativeEvent.layout.width)} pointerEvents="none">
      {width > 0 && <MushafPageView page={page} data={parts.data} model={parts.model} palette={palette} width={width} height={width * PAGE_TEXT_RATIO}
        top={surahBefore(page)} names={SURAH_TITLES} forgot={NONE} saved={NO_SAVES} onTouch={noTouch} slice={parts.slice} />}
    </View>
  );
});

export const AyatRange = memo(function AyatRange({ from, to, palette }: { from: string; to: string; palette: Palette }) {
  const [width, setWidth] = useState(0);
  const parts = useMemo(() => {
    const first = pageOfAyah(from);
    const last = pageOfAyah(to);
    if (!first || !last) return [];
    return Array.from({ length: last - first + 1 }, (_, i) => first + i).flatMap(page => {
      const data = pageData(page);
      const model = pageModel(data, surahBefore(page));
      const slice = rangeSlice(model.lines, data.items, from, to);
      return slice ? [{ page, data, model, slice }] : [];
    });
  }, [from, to]);
  const keys = useMemo(() => {
    const [surah, first] = from.split(':').map(Number);
    const last = Number(to.split(':')[1]);
    return Array.from({ length: last - first + 1 }, (_, i) => `${surah}:${first + i}`);
  }, [from, to]);
  return (
    <AyahMenuPress menu={keys}>
    <View onLayout={event => setWidth(event.nativeEvent.layout.width)}>
      {width > 0 && parts.map(part => (
        <MushafPageView key={part.page} page={part.page} data={part.data} model={part.model} palette={palette} width={width} height={width * PAGE_TEXT_RATIO}
          top={surahBefore(part.page)} names={SURAH_TITLES} forgot={NONE} saved={NO_SAVES} onTouch={noTouch} slice={part.slice} />
      ))}
    </View>
    </AyahMenuPress>
  );
});

export const SurahJoin = memo(function SurahJoin({ surah, palette }: { surah: number; palette: Palette }) {
  const [width, setWidth] = useState(0);
  const [inner, setInner] = useState(0);
  const parts = useMemo(() => {
    const page = pageOfAyah(`${surah}:1`);
    if (!page) return [];
    const last = surah > 1 ? `${surah - 1}:${ayahCounts.get(surah - 1)}` : null;
    const data = pageData(page);
    const model = pageModel(data, surahBefore(page));
    const end = OPENING_ENDS[surah] ?? 1;
    const slice = surahJoin(model.lines, data.items, surah, last, end);
    if (!slice) return [];
    const near = (at: number, from: string, to: string) => {
      const other = pageData(at);
      const otherModel = pageModel(other, surahBefore(at));
      const rows = rangeSlice(otherModel.lines, other.items, from, to);
      return rows ? [{ page: at, data: other, model: otherModel, slice: rows }] : [];
    };
    return [
      ...(slice.before && last && page > 1 ? near(page - 1, last, last) : []),
      { page, data, model, slice },
      ...(slice.after ? near(page + 1, `${surah}:1`, `${surah}:${end}`) : []),
    ];
  }, [surah]);
  const keys = useMemo(() => [...(surah > 1 ? [`${surah - 1}:${ayahCounts.get(surah - 1)}`] : []), `${surah}:1`], [surah]);
  return (
    <AyahMenuPress menu={keys}>
    <View style={frameOuter(palette)} onLayout={event => setWidth(event.nativeEvent.layout.width)}>
    <View style={frameInner(palette, width)}>
    <View onLayout={event => setInner(event.nativeEvent.layout.width)}>
      {inner > 0 && parts.map((part, at) => (
        <Fragment key={part.page}>
        {at > 0 && <PageTurn from={part.page - 1} palette={palette} width={inner} />}
        <MushafPageView page={part.page} data={part.data} model={part.model} palette={palette} width={inner} height={inner * PAGE_TEXT_RATIO}
          top={surahBefore(part.page)} names={SURAH_TITLES} forgot={NONE} saved={NO_SAVES} onTouch={noTouch} slice={part.slice} />
        </Fragment>
      ))}
    </View>
    </View>
    </View>
    </AyahMenuPress>
  );
});

type Part = { page: number; data: ReturnType<typeof pageData>; model: ReturnType<typeof pageModel>; slice: { from: number; to: number } };

function pageParts(surah: number, first: number, last: number, titled: boolean): Part[] {
  const start = pageOfAyah(`${surah}:${first}`);
  const end = pageOfAyah(`${surah}:${last}`);
  if (!start || !end) return [];
  return Array.from({ length: end - start + 1 }, (_, at) => start + at).flatMap(page => {
    const data = pageData(page);
    const model = pageModel(data, surahBefore(page));
    const rows = rangeSlice(model.lines, data.items, `${surah}:${first}`, `${surah}:${last}`);
    if (!rows) return [];
    const title = titled && page === start ? data.items.findIndex(item => 'surah' in item && item.surah === surah && Object.keys(item).length === 1) : -1;
    return [{ page, data, model, slice: title >= 0 ? { ...rows, from: title } : rows }];
  });
}

export const SurahEnds = memo(function SurahEnds({ surah, palette }: { surah: number; palette: Palette }) {
  const [width, setWidth] = useState(0);
  const [inner, setInner] = useState(0);
  const count = ayahCounts.get(surah) ?? 1;
  const opening = WHOLE_SURAHS.has(surah) ? count : Math.min(OPENING_ENDS[surah] ?? 1, count);
  const skipped = Math.max(0, count - opening - 1);
  const parts = useMemo(() => [
    pageParts(surah, 1, opening, true),
    opening < count ? pageParts(surah, opening + 1 + skipped, count, false) : [],
  ], [surah, opening, count, skipped]);
  const draw = (part: Part) => (
    <MushafPageView key={part.page} page={part.page} data={part.data} model={part.model} palette={palette} width={inner} height={inner * PAGE_TEXT_RATIO}
      top={surahBefore(part.page)} names={SURAH_TITLES} forgot={NONE} saved={NO_SAVES} onTouch={noTouch} slice={part.slice} />
  );
  return (
    <AyahMenuPress menu={[`${surah}:1`, `${surah}:${count}`]}>
    <View style={frameOuter(palette)} onLayout={event => setWidth(event.nativeEvent.layout.width)}>
    <View style={frameInner(palette, width)}>
    <View onLayout={event => setInner(event.nativeEvent.layout.width)}>
      {inner > 0 && parts[0].map(draw)}
      {inner > 0 && skipped > 0 && <SkippedAyat count={skipped} palette={palette} width={inner} />}
      {inner > 0 && parts[1].map(draw)}
    </View>
    </View>
    </View>
    </AyahMenuPress>
  );
});

export function SurahHead({ surah, palette, width }: { surah: number; palette: Palette; width: number }) {
  const part = useMemo(() => {
    const page = pageOfAyah(`${surah}:1`);
    if (!page) return null;
    const data = pageData(page);
    const title = data.items.findIndex(item => 'surah' in item && item.surah === surah && Object.keys(item).length === 1);
    if (title < 0) return null;
    const basmala = 'basmala' in (data.items[title + 1] ?? {});
    return { page, data, model: pageModel(data, surahBefore(page)), slice: { from: title, to: basmala ? title + 1 : title } };
  }, [surah]);
  if (!part || width <= 0) return null;
  return (
    <MushafPageView page={part.page} data={part.data} model={part.model} palette={palette} width={width} height={width * PAGE_TEXT_RATIO}
      top={surahBefore(part.page)} names={SURAH_TITLES} forgot={NONE} saved={NO_SAVES} onTouch={noTouch} slice={part.slice} />
  );
}
