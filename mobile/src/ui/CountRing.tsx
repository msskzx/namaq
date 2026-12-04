import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Tap } from '@/ui/Tap';
import { Text } from '@/ui/Text';
import type { Palette } from '@/lib/theme';

const STEP_GAP = 8;

export default function CountRing({ count, target, shown, done, label, hint, onPress, palette, size = 168, parts = [target] }: {
  count: number; target: number; shown: string; done: boolean; label: string; hint: string; onPress: () => void; palette: Palette; size?: number;
  parts?: readonly number[];
}) {
  const stroke = 10;
  const r = (size - stroke) / 2;
  const round = 2 * Math.PI * r;
  const gap = parts.length > 1 ? STEP_GAP : 0;
  const arcs = parts.map((part, i) => {
    const before = parts.slice(0, i).reduce((sum, n) => sum + n, 0);
    const length = (round * part) / target - gap;
    const filled = Math.min(part, Math.max(0, count - before));
    return { key: i, start: (round * before) / target, length, fill: (length * filled) / part, full: filled >= part };
  });
  const turn = `rotate(-90 ${size / 2} ${size / 2})`;
  return (
    <Tap onPress={onPress} disabled={done} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: done }}
      style={({ pressed }) => ({ width: size, height: size, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}>
      <Svg width={size} height={size} style={{ position: 'absolute' }} accessible={false}>
        {arcs.map(arc => (
          <Circle key={`back-${arc.key}`} cx={size / 2} cy={size / 2} r={r} stroke={palette.paperDeep} strokeWidth={stroke} fill="none"
            strokeDasharray={`${arc.length} ${round}`} strokeDashoffset={-arc.start} transform={turn} />
        ))}
        {arcs.filter(arc => arc.fill > 0).map(arc => (
          <Circle key={`fill-${arc.key}`} cx={size / 2} cy={size / 2} r={r} stroke={done || (gap && arc.full) ? palette.green : palette.accent} strokeWidth={stroke} fill="none"
            strokeLinecap={gap ? 'butt' : 'round'} strokeDasharray={`${arc.fill} ${round}`} strokeDashoffset={-arc.start} transform={turn} />
        ))}
      </Svg>
      <View style={{ alignItems: 'center' }}>
        <Text style={{ color: done ? palette.green : palette.ink, fontSize: 40, lineHeight: 52 }}>{shown}</Text>
        <Text style={{ color: palette.muted, fontSize: 14 }}>{hint}</Text>
      </View>
    </Tap>
  );
}
