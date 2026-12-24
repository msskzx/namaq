import { Pressable, View } from 'react-native';
import type { Palette } from '@/lib/theme';

export default function StepBar({ count, at, done, onStep, label, palette, tone = palette.green }: { count: number; at?: number; done: (step: number) => boolean; onStep: (step: number) => void; label: (step: number) => string; palette: Palette; tone?: string }) {
  return (
    <View style={{ direction: 'rtl', flexDirection: 'row', gap: 4 }}>
      {Array.from({ length: count }, (_, i) => (
        <Pressable key={i} onPress={() => onStep(i)} hitSlop={{ top: 12, bottom: 12, left: 2, right: 2 }} accessibilityRole="button" accessibilityLabel={label(i)} accessibilityState={{ selected: i === at }} style={{ flex: 1, height: 20, justifyContent: 'center' }}>
          <View style={{ height: 4, borderRadius: 2, backgroundColor: done(i) ? tone : palette.rule }} />
        </Pressable>
      ))}
    </View>
  );
}
