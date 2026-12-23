import Animated, { interpolate, interpolateColor, useAnimatedStyle } from 'react-native-reanimated';
import type { LucideIcon } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import type { Palette } from '@/lib/theme';
import { Tap } from '@/ui/Tap';
import { useOnProgress } from '@/ui/motion';

const TRACK = 46;
const KNOB = 22;
const TRAVEL = TRACK - KNOB - 6;

export default function Toggle({ on, onChange, label, palette, disabled = false, Icon }: { on: boolean; onChange: (on: boolean) => void; label: string; palette: Palette; disabled?: boolean; Icon?: LucideIcon }) {
  const progress = useOnProgress(on);
  const off = palette.toggleOff;
  const track = useAnimatedStyle(() => ({
    borderColor: interpolateColor(progress.get(), [0, 1], [off, palette.accent]),
    backgroundColor: interpolateColor(progress.get(), [0, 1], [off, palette.accentFill]),
  }));
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: interpolate(progress.get(), [0, 1], [0, TRAVEL]) }] }));
  const knobbed = (
    <Animated.View style={[{ width: TRACK, height: 28, borderRadius: 14, padding: 2, borderWidth: 1, direction: 'ltr', alignItems: 'flex-start' }, track]}>
      <Animated.View style={[{ width: KNOB, height: KNOB, borderRadius: KNOB / 2, backgroundColor: palette.onAccent }, knob]} />
    </Animated.View>
  );
  return (
    <Tap onPress={() => !disabled && onChange(!on)} accessibilityRole="switch" accessibilityState={{ checked: on, disabled }} accessibilityLabel={label}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 10, opacity: disabled ? 0.5 : 1, paddingVertical: 6 }}>
      {Icon ? <Icon size={20} color={palette.ink} /> : knobbed}
      <Text style={{ color: palette.ink, fontSize: Icon ? 16 : 15, ...(Icon ? { flex: 1, textAlign: 'right' as const } : null) }}>{label}</Text>
      {Icon ? knobbed : null}
    </Tap>
  );
}
