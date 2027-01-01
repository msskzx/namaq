import { memo, useMemo, useState } from 'react';
import { View } from 'react-native';
import { pageModel, reciteView } from '@shared/quran/recitePage';
import { ayahSlice, pageEnd, pageOpening, pageTop, READING_LINES } from '@shared/quran/ayahSlice';
import MushafPageView, { type Checked, type Touch, type Write } from './MushafPageView';
import { ayahMushafWords, pageData, pageOfAyah, surahBefore } from '@/lib/mushaf';
import LitAyat from './quran/text/LitAyat';
import CopyAyat from './quran/text/CopyAyat';
import type { Palette } from '@/lib/theme';
import { SURAH_TITLES } from '@shared/quran/surahNames';
import { AyahMenuPress, type AyahMenuKeys } from '@/ui/AyahMenuPress';

const PAGE_TEXT_RATIO = 1.5;
const LINES_ROOM = { width: '100%', maxWidth: 560, alignSelf: 'center' } as const;
const NONE: Readonly<Record<string, unknown>> = {};
const NO_SAVES: ReadonlySet<string> = new Set();
const noTouch = () => {};

export function pageWords(ayah: string): string[] {
  const page = pageOfAyah(ayah);
  if (!page) return [];
  const model = pageModel(pageData(page), surahBefore(page));
  return model.lines.flatMap(line => line?.filter(group => group.word && `${group.surah}:${group.ayah}` === ayah).map(group => group.word) ?? []);
}

function AyahLines({ ayah, menu, palette, write, checked, shown, words = 0, whole = false, gaps, misread, onTouch = noTouch }: { ayah: string; palette: Palette; write: Write | null; checked: Checked | null; shown: boolean;
  menu: AyahMenuKeys;
  onTouch?: (touch: Touch, key: string | null, x: number, y: number, word?: number) => void;
  words?: number;
  whole?: boolean;
  gaps?: number[];
  misread?: ReadonlySet<string> }) {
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
    <AyahMenuPress menu={menu} palette={palette}>
    <View style={LINES_ROOM} onLayout={event => setWidth(event.nativeEvent.layout.width)}>
      {shown && <CopyAyat keys={[ayah]} />}
      {width > 0 && parts.previous && (
        <MushafPageView page={parts.previous.page} data={parts.previous.data} model={parts.previous.model} palette={palette} width={width} height={height}
          top={surahBefore(parts.previous.page)} names={SURAH_TITLES} forgot={NONE} saved={NO_SAVES} onTouch={onTouch} slice={parts.previous.slice} />
      )}
      {width > 0 && (
        <MushafPageView page={page} data={parts.data} model={parts.model} palette={palette} width={width} height={height} top={surahBefore(page)}
          names={SURAH_TITLES} recite={whole ? undefined : recite} forgot={NONE} saved={NO_SAVES} onTouch={onTouch} write={shown ? null : write} checked={shown ? checked : null} misread={misread} slice={parts.slice} />
      )}
    </View>
    </AyahMenuPress>
  );
}

export default memo(AyahLines);

export const PAGE_LINES = 15;

export const PageTop = memo(function PageTop({ page, palette, lines = READING_LINES, opening, mark, whole = false }: { page: number; palette: Palette; lines?: number; opening?: number; mark?: string; whole?: boolean }) {
  const [width, setWidth] = useState(0);
  const parts = useMemo(() => {
    const data = pageData(page);
    return { data, model: pageModel(data, surahBefore(page)), slice: opening ? pageOpening(data.items, opening) : pageTop(data.items, lines) };
  }, [page, lines, opening]);
  return (
    <View style={LINES_ROOM} onLayout={event => setWidth(event.nativeEvent.layout.width)} pointerEvents="none">
      {whole && <CopyAyat keys={[...new Set(parts.model.lines.flatMap(line => line?.filter(group => group.word).map(group => `${group.surah}:${group.ayah}`) ?? []))]} />}
      {width > 0 && <MushafPageView page={page} data={parts.data} model={parts.model} palette={palette} width={width} height={width * PAGE_TEXT_RATIO}
        top={surahBefore(page)} names={SURAH_TITLES} mark={mark} forgot={NONE} saved={NO_SAVES} onTouch={noTouch} slice={whole ? undefined : parts.slice} />}
    </View>
  );
});

export const AyatRange = memo(function AyatRange({ from, to, palette }: { from: string; to: string; palette: Palette }) {
  const ayat = useMemo(() => {
    const [surah, first] = from.split(':').map(Number);
    const last = Number(to.split(':')[1]);
    return Array.from({ length: last - first + 1 }, (_, i) => {
      const key = `${surah}:${first + i}`;
      return { key, words: ayahMushafWords(key), lit: [], number: first + i };
    });
  }, [from, to]);
  const keys = useMemo(() => ayat.map(ayah => ayah.key), [ayat]);
  return <LitAyat ayat={ayat} menu={keys} palette={palette} />;
});
