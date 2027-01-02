import { useState, useSyncExternalStore } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { useIsFocused } from 'expo-router';
import { Pointer, X } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import { TAB_BAR, useTabBarSpace } from '@/ui/tabBarSpace';
import { useCompact } from '@/lib/chrome';
import { useGuidance } from '@/lib/guides';
import { useAfter } from '@/lib/hooks/useAfter';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useScreenReader } from '@/lib/hooks/useScreenReader';
import { hintsSeen } from '@/lib/settings';
import { interestsAsked } from '@shared/interests';
import { HINTS, type TextHintId } from '@shared/tabHints';
import { SHADE, type Palette } from '@/lib/theme';

const SHOWN_FOR = 10_000;

export default function TabHint({ id, palette, hidden }: { id: TextHintId; palette: Palette; hidden?: boolean }) {
  const [seen, setSeen] = hintsSeen.use();
  const welcomed = useSyncExternalStore(interestsAsked.subscribe, interestsAsked.read, interestsAsked.server);
  const focused = useIsFocused();
  const { step, arrived } = useGuidance();
  if (hidden || step || arrived || !welcomed || !focused || seen.includes(id)) return null;
  return <Hint key={id} id={id} palette={palette} close={() => setSeen([...hintsSeen.get().filter(item => item !== id), id])} />;
}

function Hint({ id, palette, close }: { id: TextHintId; palette: Palette; close: () => void }) {
  const space = useTabBarSpace();
  const compact = useCompact();
  const [compactAtFirst] = useState(compact);
  const spoken = useScreenReader();
  useOnChange([compact], () => { if (compact && !compactAtFirst && !spoken) close(); });
  useAfter(SHOWN_FOR, () => { if (!spoken) close(); });
  return (
    <Animated.View entering={FadeIn.duration(400).delay(600)} exiting={FadeOut.duration(200)} pointerEvents="box-none"
      style={{ position: 'absolute', left: TAB_BAR.side, right: TAB_BAR.side, bottom: space, borderRadius: 14, boxShadow: SHADE.hintShadow }}>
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
