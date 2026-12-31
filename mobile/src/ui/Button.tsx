import { View } from 'react-native';
import { Text } from '@/ui/Text';
import type { LucideProps } from 'lucide-react-native';
import { usePalette } from '@/lib/theme';
import { Tap } from '@/ui/Tap';
import { FILL_EDGE } from '@/lib/palette';

type Props = {
  label?: string;
  Icon?: (props: LucideProps) => React.ReactNode;
  onPress?: () => void;
  variant?: 'primary' | 'outline' | 'plain';
  active?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
  big?: boolean;
  huge?: boolean;
  grow?: boolean;
  pill?: boolean;
  tone?: 'green' | 'muted';
  iconFirst?: boolean;
};

export const BUTTON_SIDE = 14;
export const BUTTON_CORNER = 10;

export default function Button({ label, Icon, onPress, variant = 'outline', active, disabled, accessibilityLabel, big, huge, grow, pill = false, tone, iconFirst = false }: Props) {
  const palette = usePalette();
  const green = tone === 'green';
  const filled = !disabled && (variant === 'primary' || (active && !green));
  const color = filled ? palette.onAccent : disabled || tone === 'muted' ? palette.muted : green ? palette.green : palette.ink;
  const icon = Icon && <Icon size={big ? 22 : 20} color={color} />;
  return (
    <Tap onPress={onPress} disabled={disabled || !onPress} accessibilityRole={onPress ? 'button' : 'text'} accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={onPress ? { disabled, selected: active } : undefined} hitSlop={6}
      style={({ pressed }) => ({
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
        minHeight: huge ? 88 : big ? 50 : BUTTON_HEIGHT, minWidth: label ? undefined : 42, paddingHorizontal: label ? (big ? 20 : grow ? 10 : BUTTON_SIDE) : 8, borderRadius: pill ? (big ? 25 : 21) : BUTTON_CORNER, flexGrow: grow ? 1 : 0,
        backgroundColor: filled ? palette.accentFill : 'transparent',
        borderWidth: variant === 'plain' ? 0 : 1, borderColor: filled ? palette[FILL_EDGE] : green && active ? palette.green : palette.rule,
        opacity: disabled ? 0.6 : pressed ? 0.7 : 1,
      })}>
      {iconFirst && icon}
      {label ? <Text style={{ color, fontSize: huge ? 36 : big ? 18 : 16, lineHeight: huge ? 54 : undefined, marginTop: huge ? 8 : 0, fontWeight: huge ? '700' : variant === 'primary' ? '600' : '400' }}>{label}</Text> : null}
      {!iconFirst && icon}
    </Tap>
  );
}

export const BUTTON_HEIGHT = 42;

export function ButtonFace({ label }: { label: string }) {
  const palette = usePalette();
  return (
    <View style={{ minHeight: BUTTON_HEIGHT, paddingHorizontal: BUTTON_SIDE, borderRadius: BUTTON_CORNER, borderWidth: 1, borderColor: palette.rule, justifyContent: 'center' }}>
      <Text style={{ color: palette.ink, fontSize: 16 }}>{label}</Text>
    </View>
  );
}

export function Row({ children, gap = 8 }: { children: React.ReactNode; gap?: number }) {
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap }}>{children}</View>;
}
