import { useId, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import type { Palette } from '@/lib/theme';

export function FadeEdge({ height, palette }: { height: number; palette: Palette }) {
  const id = `fade${useId().replace(/[^A-Za-z0-9_-]/g, '')}`;
  return (
    <Svg pointerEvents="none" width="100%" height={height} style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
      <Defs><LinearGradient id={id} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={palette.card} stopOpacity={0} /><Stop offset="1" stopColor={palette.card} stopOpacity={1} /></LinearGradient></Defs>
      <Rect width="100%" height={height} fill={`url(#${id})`} />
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
