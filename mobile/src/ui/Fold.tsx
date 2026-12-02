import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import TapRow from '@/ui/TapRow';
import type { Palette } from '@/lib/theme';

export const FOLD_OVER = 160;
export const FOLD_LINES = 3;

export default function Fold({ long, palette, children }: { long: boolean; palette: Palette; children: (lines?: number) => ReactNode }) {
  const [open, setOpen] = useState(false);
  const Arrow = open ? ChevronUp : ChevronDown;
  return (
    <View style={{ gap: 2 }}>
      {children(long && !open ? FOLD_LINES : undefined)}
      {long ? (
        <TapRow onPress={() => setOpen(was => !was)} expanded={open} label={open ? 'اطوِ النص' : 'النص كاملًا'} style={{ alignItems: 'center', gap: 4, alignSelf: 'flex-start' }}>
          <Text style={{ color: palette.muted, fontSize: 14 }}>{open ? 'اطوِ' : 'النص كاملًا'}</Text>
          <Arrow size={16} color={palette.muted} />
        </TapRow>
      ) : null}
    </View>
  );
}
