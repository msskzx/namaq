import { useSyncExternalStore } from 'react';
import { View } from 'react-native';
import { bandRuns, type MushafBand } from '@shared/quran/quranText/bands';
import { bandTone } from '@/lib/marks';
import type { Palette } from '@/lib/theme';
import type { WordBoxes } from '@/lib/wordBoxes';

export type BandCell = { band: MushafBand | null; word?: boolean };

export default function MushafBands({ line, cells, boxes, palette }: { line: string; cells: BandCell[]; boxes: WordBoxes; palette: Palette }) {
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
    const r = before ? 0 : 4, l = after ? 0 : 4;
    return <View key={`${key}${run.from}`} pointerEvents="none" style={{ position: 'absolute', left, top, width: right - left, height: bottom - top,
      borderTopRightRadius: r, borderBottomRightRadius: r, borderTopLeftRadius: l, borderBottomLeftRadius: l, backgroundColor: run.tone }} />;
  });
  return [...layer('b', cells.map(cell => (cell.band ? bandTone(palette, cell.band) : undefined))), ...layer('w', cells.map(cell => (cell.word ? bandTone(palette, 'word') : undefined)))];
}
