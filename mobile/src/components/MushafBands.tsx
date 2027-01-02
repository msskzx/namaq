import { useSyncExternalStore } from 'react';
import type { SharedValue } from 'react-native-reanimated';
import { SweptBand } from './quran/text/QuranLines';
import { View } from 'react-native';
import { bandRuns, type MushafBand } from '@shared/quran/quranText/bands';
import { bandTone } from '@/lib/marks';
import type { Palette } from '@/lib/theme';
import type { WordBoxes } from '@/lib/wordBoxes';

type Fill = { key: string; progress: SharedValue<number>; from: number; to: number; total: number };

export type BandCell = { key: string; band: MushafBand | null; word?: boolean };

export default function MushafBands({ line, cells, boxes, palette, fill }: { fill?: Fill; line: string; cells: BandCell[]; boxes: WordBoxes; palette: Palette }) {
  const read = () => boxes.ofLine(line);
  const placed = useSyncExternalStore(boxes.subscribe, read, read);
  const layer = (key: string, tones: (string | undefined)[]) => bandRuns(tones).filter(run => run.tone).map(run => {
    const found = cells.slice(run.from, run.to).map((_, i) => placed[run.from + i]).filter(Boolean);
    if (!found.length) return null;
    const before = run.before ? placed[run.from - 1] : undefined;
    const after = run.after ? placed[run.to] : undefined;
    const edge = Math.max(...found.map(box => box.x + box.w)), end = Math.min(...found.map(box => box.x));
    const right = before ? (edge + before.x) / 2 : edge, left = after ? (end + after.x + after.w) / 2 : end;
    const top = Math.min(...found.map(box => box.y)), bottom = Math.max(...found.map(box => box.y + box.h));
    if (fill && key === 'hold') return <View key={key} pointerEvents="none" style={{ position: 'absolute', left, top, width: right - left, height: bottom - top }}>
      <SweptBand sweep={fill.progress} from={fill.from / fill.total} share={(fill.to - fill.from) / fill.total} style={{ backgroundColor: bandTone(palette, 'mark') }} />
    </View>;
    const r = before ? 0 : 4, l = after ? 0 : 4;
    return <View key={`${key}${run.from}`} pointerEvents="none" style={{ position: 'absolute', left, top, width: right - left, height: bottom - top,
      borderTopRightRadius: r, borderBottomRightRadius: r, borderTopLeftRadius: l, borderBottomLeftRadius: l, backgroundColor: run.tone }} />;
  });
  return [...layer('b', cells.map(cell => (cell.band && cell.key !== fill?.key ? bandTone(palette, cell.band) : undefined))), ...layer('w', cells.map(cell => (cell.word ? bandTone(palette, 'word') : undefined))),
    ...(fill ? layer('hold', cells.map(cell => (cell.key === fill.key ? bandTone(palette, 'mark') : undefined))) : [])];
}
