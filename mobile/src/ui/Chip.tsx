import { View } from 'react-native';
import Animated, { interpolate, interpolateColor, useAnimatedStyle } from 'react-native-reanimated';
import { Check, type LucideProps } from 'lucide-react-native';
import { StandardButton } from '@/ui/IconButton';
import { num } from '@shared/quran/arabicNumber';
import { MovingText, Text } from '@/ui/Text';
import { Tap } from '@/ui/Tap';
import { SMALL_CHIP } from '@/ui/tapSize';
import { useOnProgress } from '@/ui/motion';
import type { Palette } from '@/lib/theme';
import { nameTone } from '@/lib/palette';
import { QuranWord } from '@/components/quran/text/AyahFlow';

const clear = (color: string) => (color.length === 7 ? `${color}00` : color);
const CHECK = 13;
const GAP = 5;
const CHECK_ROOM = (CHECK + GAP) / 2;

export default function Chip({ label, on, onPress, palette, role = 'button', check = false, lit = false, tint, quran = false, dashed = false, small = false, soft = false, solid = false, count, onClear, Icon, accessibilityLabel, grow = false, muted = false, band }: {
  label: string; on: boolean; onPress?: () => void; palette: Palette;
  role?: 'button' | 'link' | 'radio' | 'checkbox' | 'tab' | 'text';
  check?: boolean;
  lit?: boolean;
  tint?: string;
  quran?: boolean;
  dashed?: boolean;
  small?: boolean;
  soft?: boolean;
  solid?: boolean;
  count?: number;
  Icon?: (props: LucideProps) => React.ReactNode;
  onClear?: () => void;
  accessibilityLabel?: string;
  grow?: boolean;
  muted?: boolean;
  band?: string;
}) {
  const progress = useOnProgress(on);
  const accent = tint ?? palette.accent;
  const filled = on && !lit;
  const banded = on && !!band;
  const color = filled ? (tint ? palette.onTint : palette.onAccent) : banded ? palette.ink : on ? accent : muted ? palette.muted : palette.ink;
  const words = on && !filled && !banded ? palette.ink : color;
  const bgOn = band ?? (lit ? palette.paperDeep : tint ?? palette.accentFill);
  const borderOn = band ?? accent;
  const bgOff = soft ? nameTone(palette, 'nameTap') : solid ? palette.card : clear(bgOn);
  const borderOff = dashed ? accent : muted || soft ? clear(palette.rule) : palette.rule;
  const wordsOff = muted ? palette.muted : palette.ink;
  const wordsOn = band || lit ? palette.ink : tint ? palette.onTint : palette.onAccent;
  const checkOn = band ? palette.ink : lit ? accent : tint ? palette.onTint : palette.onAccent;
  const shell = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.get(), [0, 1], [bgOff, bgOn]),
    borderColor: interpolateColor(progress.get(), [0, 1], [borderOff, borderOn]),
  }));
  const centred = check && !Icon;
  const moving = useAnimatedStyle(() => ({
    color: interpolateColor(progress.get(), [0, 1], [wordsOff, wordsOn]),
    transform: [{ translateX: centred ? interpolate(progress.get(), [0, 1], [CHECK_ROOM, 0]) : 0 }],
  }));
  const counting = useAnimatedStyle(() => ({
    color: interpolateColor(progress.get(), [0, 1], [palette.muted, palette.ink]),
    transform: [{ translateX: centred ? interpolate(progress.get(), [0, 1], [CHECK_ROOM, 0]) : 0 }],
  }));
  const checked = useAnimatedStyle(() => ({ opacity: progress.get(), transform: [{ scale: interpolate(progress.get(), [0, 1], [0.6, 1]) }] }));
  if (onClear) return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: SMALL_CHIP, paddingStart: 12, paddingEnd: 4, flexShrink: 1, borderRadius: 999, borderWidth: 1, borderColor: palette.rule }}>
      <Text numberOfLines={1} style={{ flexShrink: 1, color: palette.ink, fontSize: 14 }}>{label}</Text>
      <StandardButton kind="close" label={`إزالة ${label}`} onPress={onClear} size="small" />
    </View>
  );
  return (
    <Tap onPress={onPress} disabled={!onPress} hitSlop={small ? 6 : 4} accessibilityRole={role} accessibilityLabel={accessibilityLabel}
      accessibilityState={role === 'radio' || role === 'checkbox' ? { checked: on } : role === 'text' || role === 'link' ? undefined : { selected: on }} aria-selected={role === 'tab' ? on : undefined} aria-checked={role === 'radio' || role === 'checkbox' ? on : undefined}
      style={({ pressed }) => ({ maxWidth: '100%', ...(grow ? { flexGrow: 1 } : null), opacity: pressed ? 0.6 : 1 })}>
      <Animated.View style={[{ flexDirection: 'row', alignItems: 'center', gap: GAP, flexGrow: 1, ...(grow ? { justifyContent: 'center' as const } : null), ...(small ? { height: SMALL_CHIP } : { minHeight: 36 }), paddingHorizontal: quran ? 14 : 12, borderRadius: 999,
        borderWidth: 1, borderStyle: dashed ? 'dashed' : 'solid' }, shell]}>
        {check && (
          <Animated.View style={[{ width: CHECK, height: CHECK, alignItems: 'center', justifyContent: 'center' }, checked]}>
            <Check size={CHECK} color={checkOn} />
          </Animated.View>
        )}
        {Icon && <Icon size={15} color={color} />}
        {!label ? null : quran ? <QuranWord look={{ color: words }}>{label}</QuranWord>
          : <MovingText moving={moving} numberOfLines={small ? 1 : undefined} style={{ flexShrink: 1, fontSize: small ? 14 : 15, color: wordsOff, textAlign: 'center' }}>{label}</MovingText>}
        {count !== undefined && <MovingText moving={counting} style={{ color: palette.muted, fontSize: 11 }}>{num(count)}</MovingText>}
      </Animated.View>
    </Tap>
  );
}
