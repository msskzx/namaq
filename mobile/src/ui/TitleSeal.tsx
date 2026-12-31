import Svg, { Circle, G, Path } from 'react-native-svg';
import { placeInRing } from '@/lib/nastaliq';
import titles from '@/lib/titleSeals.json';
import type { Palette } from '@/lib/theme';

const SIZE = 56;
const MIDDLE = SIZE / 2;
const EDGE = 1.5;
const INSET = 5;
const WORDS = { middle: MIDDLE, radius: 22.8, largest: 19, gap: 0.5 };

export default function TitleSeal({ written, size = SIZE, ground = 'none', palette }: { written: readonly string[]; size?: number; ground?: string; palette: Palette }) {
  const lines = placeInRing(titles, written, WORDS);
  return (
    <Svg testID="title-seal" width={size} height={size} viewBox={`0 0 ${SIZE} ${SIZE}`} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Circle cx={MIDDLE} cy={MIDDLE} r={MIDDLE - EDGE} fill={ground} stroke={palette.amber} strokeWidth={EDGE} />
      <Circle cx={MIDDLE} cy={MIDDLE} r={MIDDLE - INSET} fill="none" stroke={palette.amber} strokeWidth={0.7} opacity={0.4} />
      {lines.map(({ outline, place }) => <G key={place} transform={place}><Path d={outline} fill={palette.amber} /></G>)}
    </Svg>
  );
}
