import Svg, { Circle, G, Path } from 'react-native-svg';
import { placeLines } from '@/lib/nastaliq';
import titles from '@/lib/titleSeals.json';
import type { Palette } from '@/lib/theme';

const SIZE = 56;
const MIDDLE = SIZE / 2;
const EDGE = 1.5;
const INSET = 5;
const ROOM = { one: { width: 41, height: 20 }, two: { width: 36, height: 31 }, three: { width: 32, height: 36 } };
const LARGEST = 17;
const LINE_GAP = 2.5;

export default function TitleSeal({ written, size = SIZE, palette }: { written: readonly string[]; size?: number; palette: Palette }) {
  const { width, height } = written.length > 2 ? ROOM.three : written.length > 1 ? ROOM.two : ROOM.one;
  const lines = placeLines(titles, written, { top: MIDDLE - height / 2, width, height, largest: LARGEST, gap: LINE_GAP }, MIDDLE);
  return (
    <Svg testID="title-seal" width={size} height={size} viewBox={`0 0 ${SIZE} ${SIZE}`} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Circle cx={MIDDLE} cy={MIDDLE} r={MIDDLE - EDGE} fill="none" stroke={palette.amber} strokeWidth={EDGE} />
      <Circle cx={MIDDLE} cy={MIDDLE} r={MIDDLE - INSET} fill="none" stroke={palette.amber} strokeWidth={0.7} opacity={0.4} />
      {lines.map(({ outline, place }) => <G key={place} transform={place}><Path d={outline} fill={palette.amber} /></G>)}
    </Svg>
  );
}
