import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Check } from 'lucide-react-native';
import { Tap } from '@/ui/Tap';
import { MIN_TAP } from '@/ui/tapSize';
import { HERE_EDGE } from '@/ui/hereRow';
import { hereTones } from '@/lib/marks';
import { washOf } from '@/lib/palette';
import type { Palette } from '@/lib/theme';

const CIRCLE = 22;

export default function CheckRow({ on, onToggle, label, tint, rule, radio = false, palette, children }: {
  on: boolean; onToggle: () => void; label: string; tint: string; rule?: boolean; radio?: boolean; palette: Palette; children: ReactNode;
}) {
  return (
    <Tap accessibilityRole={radio ? 'radio' : 'checkbox'} accessibilityState={{ checked: on }} aria-checked={on} accessibilityLabel={label} onPress={onToggle}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: MIN_TAP, paddingVertical: 6, paddingEnd: 12, paddingStart: 12 - HERE_EDGE,
        borderStartWidth: HERE_EDGE, borderStartColor: on ? tint : 'transparent', backgroundColor: on ? hereTones(palette).band : 'transparent',
        borderTopWidth: rule ? 1 : 0, borderTopColor: washOf(palette, 'rule'), opacity: pressed ? 0.7 : 1 })}>
      {children}
      <View style={{ width: CIRCLE, height: CIRCLE, borderRadius: CIRCLE / 2, borderWidth: 2, borderColor: on ? tint : palette.muted, backgroundColor: on ? tint : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
        {on && <Check size={14} strokeWidth={3} color={palette.onTint} />}
      </View>
    </Tap>
  );
}
