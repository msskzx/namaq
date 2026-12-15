import { useSyncExternalStore } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { useIsFocused } from 'expo-router';
import { Pointer, X } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TAB_BAR, tabBarBottom, useTabBarSpace } from '@/ui/tabBarSpace';
import { useImmersive } from '@/lib/chrome';
import { useColumnSide } from '@/ui/column';
import { hintsSeen, type HintId } from '@/lib/settings';
import { interestsAsked } from '@shared/interests';
import { HINTS } from '@shared/tabHints';
import { SHADE, type Palette } from '@/lib/theme';

export default function TabHint({ id, palette, hidden }: { id: HintId; palette: Palette; hidden?: boolean }) {
  const [seen, setSeen] = hintsSeen.use();
  const welcomed = useSyncExternalStore(interestsAsked.subscribe, interestsAsked.read, interestsAsked.server);
  const focused = useIsFocused();
  const space = useTabBarSpace();
  const insets = useSafeAreaInsets();
  const column = useColumnSide();
  const reader = id === 'read' || id === 'fasila';
  const side = reader ? column : 0;
  const bottom = useImmersive() && reader ? tabBarBottom(insets.bottom) : space;
  if (hidden || !welcomed || !focused || seen.includes(id)) return null;
  const close = () => setSeen([...hintsSeen.get().filter(item => item !== id), id]);
  return (
    <Animated.View entering={FadeIn.duration(400).delay(600)} exiting={FadeOut.duration(200)} pointerEvents="box-none"
      style={{ position: 'absolute', left: TAB_BAR.side + side, right: TAB_BAR.side + side, bottom, borderRadius: 14, boxShadow: SHADE.hintShadow }}>
      <Pressable onPress={close} accessibilityRole="button" accessibilityLabel={`${HINTS[id].ar} اضغط لإخفاء التلميح.`}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, paddingStart: 14, paddingEnd: 6, borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: palette.glassEdge }}>
        <BlurView intensity={40} tint={palette.scheme} style={StyleSheet.absoluteFill} />
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: palette.glass }]} />
        <View><Pointer size={22} color={palette.ink} /></View>
        <Text style={{ flex: 1, color: palette.ink, fontSize: 15, lineHeight: 24, textAlign: 'right' }}>{HINTS[id].ar}</Text>
        <View style={{ padding: 8 }}><X size={18} color={palette.muted} /></View>
      </Pressable>
    </Animated.View>
  );
}
