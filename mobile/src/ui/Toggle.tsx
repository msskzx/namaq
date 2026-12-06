import { View } from 'react-native';
import { Text } from '@/ui/Text';
import type { Palette } from '@/lib/theme';
import { Tap } from '@/ui/Tap';

export default function Toggle({ on, onChange, label, palette, disabled = false }: { on: boolean; onChange: (on: boolean) => void; label: string; palette: Palette; disabled?: boolean }) {
  return (
    <Tap onPress={() => !disabled && onChange(!on)} accessibilityRole="switch" accessibilityState={{ checked: on, disabled }} accessibilityLabel={label}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 10, opacity: disabled ? 0.5 : 1, paddingVertical: 6 }}>
      <View style={{ width: 46, height: 28, borderRadius: 14, padding: 2, borderWidth: 1, borderColor: on ? palette.accent : palette.rule, backgroundColor: on ? palette.accentFill : palette.rule, direction: 'ltr', alignItems: on ? 'flex-end' : 'flex-start' }}>
        <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: palette.onAccent }} />
      </View>
      <Text style={{ color: palette.ink, fontSize: 15 }}>{label}</Text>
    </Tap>
  );
}
