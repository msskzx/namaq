import { useState } from 'react';
import { OutsideCard } from '@/ui/cardContext';
import { Modal, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated from 'react-native-reanimated';
import { MENU_FROM, useMarkIn } from '@/ui/motion';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SHADE, type Palette } from '@/lib/theme';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { ALL_ORIENTATIONS } from './column';

export type MenuAt = { x: number; y: number };

export default function FloatingMenu({ at, label, onClose, overlay = false, top: clear, palette, groups, bubble = false, span = 0, children }: {
  at: MenuAt | null; label: string; onClose: () => void; overlay?: boolean;
  groups?: React.ReactNode[]; bubble?: boolean; span?: number;
  top?: number; palette: Palette; children?: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [measured, setMeasured] = useState<{ at: MenuAt; width: number; height: number } | null>(null);
  const size = measured && at && measured.at.x === at.x && measured.at.y === at.y ? measured : null;
  useOnChange([at], () => { if (!at) setMeasured(null); });
  const grown = useMarkIn(!!size, MENU_FROM);
  if (!at && !overlay) return null;
  const gap = bubble ? 6 : 20;
  const above = at && size ? at.y - gap - size.height : 0;
  const top = (clear ?? insets.top) + 8;
  const place = !at || !size ? 0 : above >= top ? above : at.y + span + gap + size.height <= height - insets.bottom - 8 ? at.y + span + gap : top;
  const left = at && size ? Math.min(width - size.width - 8, Math.max(8, at.x - size.width / 2)) : 8;
  const tipDown = !!at && !!size && place < at.y;
  const tip = bubble && at && size && (
    <View pointerEvents="none" style={{ position: 'absolute', left: Math.min(size.width - 22, Math.max(10, at.x - left - 6)), width: 12, height: 12, backgroundColor: palette.paper,
      transform: [{ rotate: '45deg' }], borderColor: palette.accent, ...(tipDown ? { bottom: -7, borderRightWidth: 1, borderBottomWidth: 1 } : { top: -7, borderLeftWidth: 1, borderTopWidth: 1 }) }} />
  );
  const origin = at && size ? `${Math.round(at.x - left)}px ${tipDown ? '100%' : '0%'}` : '50% 50%';
  const bar = at && (
    <Animated.View accessibilityRole="toolbar" accessibilityLabel={label} pointerEvents={size ? 'auto' : 'none'} accessibilityElementsHidden={!size} importantForAccessibility={size ? 'auto' : 'no-hide-descendants'} onLayout={event => setMeasured({ at, width: event.nativeEvent.layout.width, height: event.nativeEvent.layout.height })}
      style={[{
        position: 'absolute', transformOrigin: origin, maxWidth: width - 16,
        top: size ? place : at.y + 20,
        left,
        padding: 5, gap: 4, borderRadius: bubble ? 36 : 12, borderWidth: 1, borderColor: bubble ? palette.accent : palette.rule,
        backgroundColor: palette.paper, shadowColor: SHADE.shadow, shadowOpacity: 0.15, shadowRadius: 10, elevation: 6,
      }, grown]}>
      {tip}
      {(groups ?? [children]).map((group, at) => (
        <View key={at} style={{ flexDirection: 'row', flexWrap: 'wrap', ...(at > 0 ? { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: palette.rule, paddingTop: 4 } : {}) }}>{group}</View>
      ))}
    </Animated.View>
  );
  if (bubble) return <><Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="أغلق" accessibilityRole="button" />{bar}</>;
  if (!overlay) return bar || null;
  return (
    <Modal visible={!!at} transparent statusBarTranslucent animationType="none" supportedOrientations={[...ALL_ORIENTATIONS]} onRequestClose={onClose}>
      <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: SHADE.menuScrim }]} onPress={onClose} accessibilityLabel="أغلق" accessibilityRole="button" />
      <OutsideCard>{bar}</OutsideCard>
    </Modal>
  );
}
