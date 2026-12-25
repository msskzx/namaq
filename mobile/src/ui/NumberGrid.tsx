import { View } from 'react-native';
import { num } from '@shared/quran/arabicNumber';
import { Text } from '@/ui/Text';
import { Tap } from '@/ui/Tap';
import type { Palette } from '@/lib/theme';
import type { Way } from '@/lib/ways';
import ZoomOpen from './ZoomOpen';

const PER_ROW = 6;

export default function NumberGrid({ numbers, wayOf, label, name = num, tone, palette }: {
  numbers: number[]; wayOf: (n: number) => Way; label: (n: number) => string; name?: (n: number) => string; tone?: string; palette: Palette;
}) {
  const colour = tone ?? palette.rule;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -3 }}>
      {numbers.map(n => (
        <View key={n} style={{ width: `${100 / PER_ROW}%`, padding: 3 }}>
          <ZoomOpen way={wayOf(n)}>{open => <Tap onPress={open} accessibilityRole="link" accessibilityLabel={label(n)}
            style={({ pressed }) => ({ aspectRatio: 1, borderRadius: 999, borderWidth: 1, borderColor: colour, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
            <Text style={{ color: tone ?? palette.ink, fontSize: 16 }}>{name(n)}</Text>
          </Tap>}</ZoomOpen>
        </View>
      ))}
    </View>
  );
}
