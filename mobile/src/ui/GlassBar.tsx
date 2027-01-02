import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { onPage, usePalette } from '@/lib/theme';

export const GLASS_BAR = 52;
export const GLASS_BAR_SMALL = 40;

export default function GlassBar({ label, style, alert, small, plain, panel, raised, children }: { label: string; style?: StyleProp<ViewStyle>; alert?: boolean; small?: boolean;
  plain?: boolean; panel?: boolean; raised?: boolean; children: React.ReactNode }) {
  const palette = usePalette();
  const over = raised ? onPage(palette) : null;
  return (
    <View accessibilityRole={plain ? undefined : alert ? 'alert' : 'toolbar'} accessibilityLabel={plain ? undefined : label} accessibilityLiveRegion={alert ? 'polite' : undefined} pointerEvents={alert ? 'none' : undefined}
      style={[{ flexDirection: 'row', alignItems: 'center', overflow: 'hidden', borderWidth: 1, borderColor: over?.edge ?? palette.glassEdge },
        panel ? { flexDirection: 'column', alignItems: 'stretch', borderRadius: 20, paddingVertical: 8, paddingHorizontal: 14, gap: 4 }
          : alert ? { borderRadius: 14, paddingVertical: 10, paddingHorizontal: 14 }
          : small ? { height: GLASS_BAR_SMALL, gap: 16, paddingHorizontal: 8, borderRadius: 999 }
          : { height: GLASS_BAR, justifyContent: 'space-evenly', borderRadius: 999 }, style]}>
      {!over && <BlurView intensity={40} tint={palette.scheme} style={StyleSheet.absoluteFill} />}
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: over?.ground ?? palette.glass }]} />
      {children}
    </View>
  );
}
