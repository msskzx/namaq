import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Tap } from '@/ui/Tap';

export default function OpenPart({ onPress, hint, style, children }: {
  onPress: () => void;
  hint: string;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  return (
    <Tap onPress={onPress} accessibilityRole="button" accessibilityHint={hint}
      style={({ pressed }) => [{ alignSelf: 'stretch', opacity: pressed ? 0.75 : 1 }, style]}>
      {children}
    </Tap>
  );
}
