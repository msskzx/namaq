import { View } from 'react-native';
import { Text } from '@/ui/Text';
import type { Palette } from '@/lib/theme';

const DOT = 10;

export default function ColourKey({ items, palette }: { items: { key: string; label: string; colour: string }[]; palette: Palette }) {
  if (!items.length) return null;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 4 }}>
      {items.map(item => (
        <View key={item.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={{ width: DOT, height: DOT, borderRadius: DOT / 2, backgroundColor: item.colour }} />
          <Text style={{ color: palette.ink, fontSize: 15 }}>{item.label}</Text>
        </View>
      ))}
    </View>
  );
}
