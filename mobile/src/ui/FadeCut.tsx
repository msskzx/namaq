import { useId, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import type { Palette } from '@/lib/theme';

export function FadeEdge({ height, palette, side = 'bottom' }: { height: number; palette: Palette; side?: 'bottom' | 'top' | 'left' }) {
  const id = `fade${useId().replace(/[^A-Za-z0-9_-]/g, '')}`;
  const left = side === 'left';
  const from = side === 'bottom' ? 0 : 1;
  const place = left ? { left: 0, top: 0, bottom: 0 } : side === 'top' ? { left: 0, right: 0, top: 0 } : { left: 0, right: 0, bottom: 0 };
  return (
    <Svg pointerEvents="none" width={left ? height : '100%'} height={left ? '100%' : height} style={{ position: 'absolute', ...place }}>
      <Defs><LinearGradient id={id} x1="0" y1="0" x2={left ? '1' : '0'} y2={left ? '0' : '1'}><Stop offset="0" stopColor={palette.card} stopOpacity={from} /><Stop offset="1" stopColor={palette.card} stopOpacity={1 - from} /></LinearGradient></Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

export default function FadeCut({ lines, lineHeight, palette, children }: { lines: number; lineHeight: number; palette: Palette; children: ReactNode }) {
  const [tall, setTall] = useState(0);
  const most = lines * lineHeight;
  return (
    <View style={{ maxHeight: most, overflow: 'hidden' }}>
      <View onLayout={event => setTall(event.nativeEvent.layout.height)}>{children}</View>
      {tall > most && <FadeEdge height={lineHeight} palette={palette} />}
    </View>
  );
}
