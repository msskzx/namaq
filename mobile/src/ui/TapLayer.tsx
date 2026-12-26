import { StyleSheet, type GestureResponderEvent } from 'react-native';
import { Tap } from './Tap';

const HOLD_AFTER = 300;

export default function TapLayer({ label, onPress, onHold, onLetGo, role = 'button', hint, disabled }: { label: string; onPress: () => void; onHold?: (event: GestureResponderEvent) => void; onLetGo?: () => void; role?: 'button' | 'link'; hint?: string; disabled?: boolean }) {
  return <Tap onPress={onPress} onLongPress={onHold} delayLongPress={HOLD_AFTER} onPressOut={onLetGo} disabled={disabled} accessibilityRole={role} accessibilityLabel={label} accessibilityHint={hint} style={StyleSheet.absoluteFill} />;
}
