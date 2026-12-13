import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import TapRow from '@/ui/TapRow';
import SizeEase from '@/ui/SizeEase';
import type { Palette } from '@/lib/theme';

export const FOLD_OVER = 160;
export const FOLD_LINES = 3;
const NO_LIMIT = 0;

export default function Fold({ long, palette, children }: { long: boolean; palette: Palette; children: (lines?: number) => ReactNode }) {
  const [open, setOpen] = useState(false);
  const [whole, setWhole] = useState(0);
  const [folded, setFolded] = useState(0);
  const hides = long && whole > folded + 1;
  const Arrow = open ? ChevronUp : ChevronDown;
  return (
    <View style={{ gap: 2 }}>
      {long && (
        <View pointerEvents="none" aria-hidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', top: 0, left: 0, right: 0, opacity: 0 }}
          onLayout={event => setWhole(event.nativeEvent.layout.height)}>
          {children(NO_LIMIT)}
        </View>
      )}
      <SizeEase>
        <View key={open ? 'open' : 'folded'} onLayout={event => { if (!open) setFolded(event.nativeEvent.layout.height); }}>
          {children(long && !open ? FOLD_LINES : NO_LIMIT)}
        </View>
      </SizeEase>
      {hides || open ? (
        <TapRow onPress={() => setOpen(was => !was)} expanded={open} label={open ? 'اطوِ النص' : 'النص كاملًا'} style={{ alignItems: 'center', gap: 4, alignSelf: 'flex-start' }}>
          <Text style={{ color: palette.muted, fontSize: 14 }}>{open ? 'اطوِ' : 'النص كاملًا'}</Text>
          <Arrow size={16} color={palette.muted} />
        </TapRow>
      ) : null}
    </View>
  );
}
