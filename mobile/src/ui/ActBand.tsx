import { Children, type ReactNode } from 'react';
import { useWindowDimensions, View } from 'react-native';
import type { Palette } from '@/lib/theme';
import { MIN_TAP } from '@/ui/tapSize';

const SIDES = 20;

export const bandColour = (palette: Palette) => (palette.card === palette.paper ? palette.paperDeep : palette.card);

export default function ActBand({ label, children, palette }: { label: string; children: ReactNode; palette: Palette }) {
  const { width } = useWindowDimensions();
  const buttons = Children.toArray(children);
  const half = Math.ceil(buttons.length / 2);
  const rows = width - SIDES < buttons.length * MIN_TAP ? [buttons.slice(0, half), buttons.slice(half)] : [buttons];
  return (
    <View accessibilityRole="toolbar" accessibilityLabel={label}
      style={{ paddingTop: 5, paddingBottom: 3, paddingHorizontal: 4, borderRadius: 14, backgroundColor: bandColour(palette) }}>
      {rows.map((row, at) => <View key={at} style={{ flexDirection: 'row', justifyContent: 'space-around' }}>{row}</View>)}
    </View>
  );
}
