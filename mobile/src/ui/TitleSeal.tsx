import { View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { placeInRing } from '@/lib/nastaliq';
import titles from '@/lib/titleSeals.json';
import type { Palette } from '@/lib/theme';
import { Tap } from '@/ui/Tap';
import { Text } from '@/ui/Text';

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

export function NamedSeal({ written, name, note, open, size, width, palette }: {
  written: readonly string[]; name: string; note?: string; open?: { onPress: () => void; hint: string }; size: number; width: number; palette: Palette;
}) {
  const drawn = (
    <>
      <TitleSeal written={written} size={size} palette={palette} />
      {note && <Text style={{ color: palette.muted, fontSize: 14 }}>{note}</Text>}
    </>
  );
  const look = { width, alignItems: 'center', gap: 4 } as const;
  if (!open) return <View accessible accessibilityRole="header" accessibilityLabel={name} style={look}>{drawn}</View>;
  return (
    <Tap onPress={open.onPress} accessibilityRole="header" accessibilityLabel={name} accessibilityHint={open.hint}
      style={({ pressed }) => [look, { opacity: pressed ? 0.75 : 1 }]}>
      {drawn}
    </Tap>
  );
}
