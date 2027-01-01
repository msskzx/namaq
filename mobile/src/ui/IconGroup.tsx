import { View } from 'react-native';
import type { LucideProps } from 'lucide-react-native';
import { blend } from '@shared/quran/compareCardLook';
import type { Palette } from '@/lib/theme';
import { Tap } from '@/ui/Tap';
import { Text } from '@/ui/Text';

export type IconAction = { name: string; label?: string; Icon: (props: LucideProps) => React.ReactNode; onPress: () => void; role?: 'button' | 'link' };

export default function IconGroup({ actions, palette }: { actions: readonly IconAction[]; palette: Palette }) {
  return (
    <View style={{ flexDirection: 'row-reverse', borderRadius: 16, paddingHorizontal: 4, backgroundColor: palette.card }}>
      {actions.map(({ name, label = name, Icon, onPress, role = 'link' }) => (
        <Tap key={name} onPress={onPress} accessibilityRole={role} accessibilityLabel={label}
          style={({ pressed }) => ({ alignItems: 'center', justifyContent: 'center', gap: 1, minWidth: 62, minHeight: 54, paddingHorizontal: 5, opacity: pressed ? 0.6 : 1 })}>
          <Icon size={19} color={palette.ink} />
          <Text style={{ color: palette.ink, fontSize: 13, lineHeight: 20 }}>{name}</Text>
        </Tap>
      ))}
    </View>
  );
}

export function IconPill({ name, label = name, Icon, onPress, palette }: Omit<IconAction, 'role'> & { palette: Palette }) {
  return (
    <Tap onPress={onPress} hitSlop={4} accessibilityRole="button" accessibilityLabel={label}
      style={({ pressed }) => ({ flexDirection: 'row-reverse', alignItems: 'center', gap: 7, minHeight: 36, paddingHorizontal: 14, borderRadius: 999, backgroundColor: blend(palette.rule, palette.card, 0.25), opacity: pressed ? 0.6 : 1 })}>
      <Icon size={16} color={palette.accent} />
      <Text style={{ color: palette.ink, fontSize: 15, fontWeight: '700' }}>{name}</Text>
    </Tap>
  );
}
