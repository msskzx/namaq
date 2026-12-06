import { Text } from '@/ui/Text';
import { Tap } from '@/ui/Tap';
import WordBand from '@/ui/WordBand';
import { MIN_TAP } from '@/ui/tapSize';
import type { Palette } from '@/lib/theme';

const GAP = 8;

export default function BandKey({ items, onPress, palette }: { items: { name: string; tone: string }[]; onPress: () => void; palette: Palette }) {
  return (
    <Tap onPress={onPress} accessibilityRole="button" accessibilityLabel={`معاني الألوان: ${items.map(item => item.name).join('، ')}`}
      style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: GAP * 1.5, rowGap: 6, paddingVertical: 8, minHeight: MIN_TAP }}>
      {items.map(item => (
        <WordBand key={item.name} tone={item.tone} gap={GAP}>
          <Text style={{ color: palette.ink, fontSize: 14 }}>{item.name}</Text>
        </WordBand>
      ))}
    </Tap>
  );
}
