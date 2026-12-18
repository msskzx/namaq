import { StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Text';
import { Tap } from '@/ui/Tap';
import { MIN_TAP } from '@/ui/tapSize';
import type { Palette } from '@/lib/theme';

const SWATCH = 14;
const ROUND = 4;

export default function BandKey({ items, onPress, palette }: { items: { name: string; tone: string }[]; onPress: () => void; palette: Palette }) {
  return (
    <Tap onPress={onPress} accessibilityRole="button" accessibilityLabel={`معاني الألوان: ${items.map(item => item.name).join('، ')}`}
      style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 18, rowGap: 6, paddingVertical: 8, minHeight: MIN_TAP, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.rule }}>
      {items.map(item => (
        <View key={item.name} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={{ width: SWATCH, height: SWATCH, borderRadius: ROUND, backgroundColor: item.tone, borderWidth: 1, borderColor: palette.muted }} />
          <Text style={{ color: palette.muted, fontSize: 13 }}>{item.name}</Text>
        </View>
      ))}
    </Tap>
  );
}
