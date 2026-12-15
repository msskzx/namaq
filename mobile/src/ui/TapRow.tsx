import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Tap } from '@/ui/Tap';
import { MIN_TAP } from '@/ui/tapSize';

export default function TapRow({ onPress, onLongPress, role = 'button', label, hint, expanded, selected, disabled, group = true, style, children }: {
  onPress: () => void; onLongPress?: () => void; role?: 'button' | 'link'; label?: string; hint?: string;
  group?: boolean;
  expanded?: boolean;
  selected?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>; children?: ReactNode;
}) {
  return (
    <Tap onPress={onPress} onLongPress={onLongPress} accessibilityRole={role} accessibilityLabel={label} accessibilityHint={hint} disabled={disabled}
      {...(group ? {} : { accessible: false })}
      {...(expanded === undefined && selected === undefined ? {} : { accessibilityState: { expanded, selected } })}
      style={[{ flexDirection: 'row', alignItems: 'stretch', minHeight: MIN_TAP }, style]}>
      {children}
    </Tap>
  );
}
