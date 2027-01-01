import type { ReactNode } from 'react';
import { View } from 'react-native';
import { CircleStop } from 'lucide-react-native';
import { Tap } from '@/ui/Tap';
import { Text } from '@/ui/Text';
import { usePalette } from '@/lib/theme';

const TALL = 50;

export default function StopPill({ name, label, onPress, children }: { name: string; label: string; onPress: () => void; children: ReactNode }) {
  const palette = usePalette();
  return (
    <Tap onPress={onPress} accessibilityRole="button" accessibilityLabel={label}
      style={({ pressed }) => ({ minHeight: TALL, borderRadius: TALL / 2, borderWidth: 1, borderColor: palette.rule, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, opacity: pressed ? 0.7 : 1 })}>
      <View accessibilityLiveRegion="polite" style={{ flex: 1, alignItems: 'center' }}>{children}</View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <CircleStop size={22} color={palette.ink} />
        <Text style={{ color: palette.ink, fontSize: 16 }}>{name}</Text>
      </View>
    </Tap>
  );
}
