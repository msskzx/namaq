import { useId, useState, type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import type { Palette } from '@/lib/theme';

export function FadeEdge({ height, palette, side = 'bottom', tone = palette.card }: { height: number; palette: Palette; side?: 'bottom' | 'top' | 'left' | 'right'; tone?: string }) {
  const id = `fade${useId().replace(/[^A-Za-z0-9_-]/g, '')}`;
  const deep = Math.round(height);
  const across = side === 'left' || side === 'right';
  const from = side === 'bottom' || side === 'right' ? 0 : 1;
  const place = side === 'left' ? { left: 0, top: 0, bottom: 0 } : side === 'right' ? { right: 0, top: 0, bottom: 0 } : side === 'top' ? { left: 0, right: 0, top: 0 } : { left: 0, right: 0, bottom: 0 };
  return (
    <Svg pointerEvents="none" width={across ? deep : '100%'} height={across ? '100%' : deep} style={{ position: 'absolute', ...place }}>
      <Defs><LinearGradient id={id} x1="0" y1="0" x2={across ? '1' : '0'} y2={across ? '0' : '1'}><Stop offset="0" stopColor={tone} stopOpacity={from} /><Stop offset="1" stopColor={tone} stopOpacity={1 - from} /></LinearGradient></Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

export function CutWindow({ most, fade, palette, gap, onTall, children }: { most: number; fade: number; palette: Palette; gap?: number;
  onTall?: (height: number) => void; children: ReactNode }) {
  const [tall, setTall] = useState(0);
  const seen = (height: number) => {
    setTall(height);
    onTall?.(height);
  };
  return (
    <View>
      <ScrollView scrollEnabled={false} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} style={{ maxHeight: Number.isFinite(most) ? most : undefined, flexGrow: 0 }} contentContainerStyle={{ gap }}
        onContentSizeChange={(_, height) => seen(height)}>
        {children}
      </ScrollView>
      {tall > most + 1 && <FadeEdge height={fade} palette={palette} />}
    </View>
  );
}

export default function FadeCut({ lines, lineHeight, palette, children }: { lines: number; lineHeight: number; palette: Palette; children: ReactNode }) {
  return <CutWindow most={lines * lineHeight} fade={lineHeight} palette={palette}>{children}</CutWindow>;
}
