import type { LucideProps } from 'lucide-react-native';
import type { Palette } from '@/lib/theme';
import { bandColour } from '@/ui/ActBand';
import { Tap } from '@/ui/Tap';
import { MIN_TAP } from '@/ui/tapSize';
import { Text } from '@/ui/Text';

export default function SheetLink({ Icon, name, onPress, palette }: { Icon: (props: LucideProps) => React.ReactNode; name: string; onPress: () => void; palette: Palette }) {
  return (
    <Tap onPress={onPress} accessibilityRole="button" accessibilityLabel={name}
      style={{ minHeight: MIN_TAP, paddingHorizontal: 14, borderRadius: MIN_TAP / 2, backgroundColor: bandColour(palette), flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <Icon size={20} color={palette.ink} />
      <Text style={{ color: palette.ink, fontSize: 16 }}>{name}</Text>
    </Tap>
  );
}
