import { View } from 'react-native';
import { Tap } from '@/ui/Tap';
import type { Palette } from '@/lib/theme';
import { MIN_TAP } from '@/ui/tapSize';

export default function StepDots({ names, at, onPick, palette, column = false, room = Infinity, done, label, spread = false }: { names: string[]; at: number; onPick?: (step: number) => void; palette: Palette;
  column?: boolean;
  room?: number;
  done?: readonly boolean[];
  label?: string;
  spread?: boolean }) {
  if (!onPick) return (
    <View accessible accessibilityLabel={label} style={spread ? { flexDirection: 'row', justifyContent: 'space-between' } : { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 5 }}>
      {names.map((name, i) => {
        const color = done?.[i] ? palette.green : i === at ? palette.accent : undefined;
        return <View key={`${i}:${name}`} style={{ width: 9, height: 9, borderRadius: 5, borderWidth: 1, borderColor: color ?? palette.rule, backgroundColor: color ?? 'transparent' }} />;
      })}
    </View>
  );
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: column ? 'column' : 'row', justifyContent: 'center' }}>
      {names.map((name, i) => (
        <Tap key={`${i}:${name}`} onPress={() => onPick(i)} accessibilityRole="tab" accessibilityLabel={name} accessibilityState={{ selected: i === at }} aria-selected={i === at}
          style={{ width: MIN_TAP, height: Math.min(MIN_TAP, room / names.length), alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: i === at ? 10 : 7, height: i === at ? 10 : 7, borderRadius: 5, backgroundColor: i === at ? palette.highlight : i < at ? palette.muted : palette.rule }} />
        </Tap>
      ))}
    </View>
  );
}
