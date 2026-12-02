import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { Text } from './Text';
import { Tap } from './Tap';
import { usePalette } from '@/lib/theme';

export default function GlassPill({ label, text, icon, small, onPress, style }: { label: string; text: string; icon?: React.ReactNode; small?: boolean;
  onPress: () => void; style?: StyleProp<ViewStyle> }) {
  const palette = usePalette();
  return (
    <Tap onPress={onPress} accessibilityRole="button" accessibilityLabel={label}
      style={[{ position: 'absolute', alignSelf: 'center', height: small ? 36 : 40, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: small ? 14 : 16,
        borderRadius: 999, overflow: 'hidden', borderWidth: 1, borderColor: palette.glassEdge }, style]}>
      <BlurView intensity={40} tint={palette.scheme} style={StyleSheet.absoluteFill} />
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: palette.glass }]} />
      {icon && <View>{icon}</View>}
      <Text style={{ color: palette.ink, fontSize: small ? 14 : 15 }}>{text}</Text>
    </Tap>
  );
}
