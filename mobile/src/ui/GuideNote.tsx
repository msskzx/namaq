import { AccessibilityInfo, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Check, X } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import { Tap } from '@/ui/Tap';
import { SHOW } from '@/ui/motion';
import { TAB_BAR, useTabBarSpace } from '@/ui/tabBarSpace';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { dark, light, SHADE, usePalette } from '@/lib/theme';

const AFTER_THE_PAGE = 250;

export default function GuideNote({ says, done = false, below, foot = 0, keyboard = 0, closeLabel, onClose }: { says: string; done?: boolean; below?: number; foot?: number; keyboard?: number; closeLabel: string; onClose: () => void }) {
  const palette = usePalette();
  const over = palette.scheme === 'dark' ? light : dark;
  const ink = done ? palette.onDone : over.ink;
  const space = useTabBarSpace();
  const { width } = useWindowDimensions();
  useOnChange([says], () => AccessibilityInfo.announceForAccessibility(says));
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: TAB_BAR.side, right: TAB_BAR.side, alignItems: 'center', ...(below === undefined ? { bottom: keyboard ? keyboard + 8 : space + foot } : { top: below }) }}>
      <Animated.View entering={FadeIn.duration(SHOW.duration).delay(AFTER_THE_PAGE)}
        style={{ maxWidth: width - 2 * TAB_BAR.side, flexDirection: 'row', alignItems: 'center', borderRadius: 16, paddingLeft: 2, paddingRight: 18, paddingVertical: 4, backgroundColor: done ? palette.doneFill : over.card, boxShadow: SHADE.barShadow }}>
        {done && <View style={{ marginLeft: 10 }}><Check size={22} strokeWidth={3} color={ink} /></View>}
        <Text style={{ flexShrink: 1, color: ink, fontSize: 18, lineHeight: 30, fontWeight: '700', textAlign: 'right' }}>{says}</Text>
        <Tap onPress={onClose} accessibilityRole="button" accessibilityLabel={closeLabel} style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}><X size={20} color={ink} /></Tap>
      </Animated.View>
    </View>
  );
}
