import { StyleSheet } from 'react-native';
import { Tap } from './Tap';

export default function TapLayer({ label, onPress, role = 'button', hint, disabled }: { label: string; onPress: () => void; role?: 'button' | 'link'; hint?: string; disabled?: boolean }) {
  return <Tap onPress={onPress} disabled={disabled} accessibilityRole={role} accessibilityLabel={label} accessibilityHint={hint} style={StyleSheet.absoluteFill} />;
}
