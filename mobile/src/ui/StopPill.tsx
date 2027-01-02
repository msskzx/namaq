import type { ReactNode } from 'react';
import { View } from 'react-native';
import { CircleStop } from 'lucide-react-native';
import { Tap } from '@/ui/Tap';
import { Text } from '@/ui/Text';
import { BUTTON_HEIGHT } from '@/ui/Button';
import { usePalette } from '@/lib/theme';

const TALL = 50;

export default function StopPill({ name, label, onPress, small = false, children }: { name: string; label: string; onPress: () => void; small?: boolean; children: ReactNode }) {
  const palette = usePalette();
  const tall = small ? BUTTON_HEIGHT : TALL;
  return (
    <Tap onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={small ? 6 : undefined}
      style={({ pressed }) => ({ minHeight: tall, borderRadius: tall / 2, borderWidth: 1, borderColor: small ? palette.accent : palette.rule, flexDirection: 'row', alignItems: 'center', gap: small ? 10 : 12, paddingHorizontal: small ? 16 : 20, flexShrink: 1, opacity: pressed ? 0.7 : 1 })}>
      <View accessibilityLiveRegion="polite" style={{ flexGrow: 1, flexShrink: 1, alignItems: 'center' }}>{children}</View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <CircleStop size={small ? 20 : 22} color={palette.ink} />
        <Text style={{ color: palette.ink, fontSize: 16 }}>{name}</Text>
      </View>
    </Tap>
  );
}
