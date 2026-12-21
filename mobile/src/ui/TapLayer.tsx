import { StyleSheet } from 'react-native';
import { Tap } from './Tap';

export default function TapLayer({ label, onPress }: { label: string; onPress: () => void }) {
  return <Tap onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={StyleSheet.absoluteFill} />;
}
