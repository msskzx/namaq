import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import TapRow from '@/ui/TapRow';
import SizeEase from '@/ui/SizeEase';
import { FadeEdge } from '@/ui/FadeCut';
import type { Palette } from '@/lib/theme';
import { useAdjustOn } from '@/lib/hooks/useAdjustOn';

export const FOLD_OVER = 160;
export const FOLD_LINES = 3;
const NO_LIMIT = 0;
const FADE = 96;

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

export function HeightFold({ most, palette, more, tone, open: opened = false, children }: {
  most: number; palette: Palette; more: string; tone?: string; open?: boolean; children: ReactNode;
}) {
  const [open, setOpen] = useState(opened);
  useAdjustOn([opened], () => { if (opened) setOpen(true); });
  const [tall, setTall] = useState(0);
  const hides = tall > most + 1;
  const Arrow = open ? ChevronUp : ChevronDown;
  return (
    <View>
      <SizeEase>
        <View style={{ maxHeight: open ? undefined : most, overflow: 'hidden' }}>
          <View onLayout={event => setTall(event.nativeEvent.layout.height)}>{children}</View>
          {hides && !open && <FadeEdge height={FADE} palette={palette} tone={tone} />}
        </View>
      </SizeEase>
      {hides && (
        <TapRow onPress={() => setOpen(was => !was)} expanded={open} label={open ? 'اطوِ' : more}
          style={{ alignItems: 'center', justifyContent: 'space-between', gap: 8, minHeight: 48, marginHorizontal: 16, borderTopWidth: 1, borderTopColor: palette.glassEdge }}>
          <Text style={{ color: palette.ink, fontSize: 16 }}>{open ? 'اطوِ' : more}</Text>
          <Arrow size={18} color={palette.muted} />
        </TapRow>
      )}
    </View>
  );
}
