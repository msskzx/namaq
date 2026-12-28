import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import type { Palette } from '@/lib/theme';
import BarShade from '@/ui/BarShade';
import { FadeEdge } from '@/ui/FadeCut';

const WORDS_OVER = 28;

export default function PictureHead({ picture, height, side, below = false, top = 0, inset, palette, children }: { picture: ReactNode; height: number; side?: number; below?: boolean; top?: number; inset: number; palette: Palette; children: ReactNode }) {
  const [tall, setTall] = useState(height);
  const fade = tall > height ? tall : height * 0.75;
  if (below) return (
    <View>
      <View style={{ height, overflow: 'hidden' }}>
        {picture}
        <FadeEdge height={height * 0.3} palette={palette} tone={palette.paper} />
      </View>
      <View style={{ marginTop: -WORDS_OVER, paddingHorizontal: inset }}>{children}</View>
    </View>
  );
  return (
    <View onLayout={event => setTall(event.nativeEvent.layout.height)} style={{ minHeight: height, justifyContent: 'flex-end', overflow: 'hidden' }}>
      <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }}>{picture}</View>
      {top ? <BarShade /> : null}
      {side ? <>
        <FadeEdge side="right" height={side} palette={palette} tone={palette.paper} />
        <FadeEdge side="right" height={side * 0.7} palette={palette} tone={palette.paper} />
        <FadeEdge height={height * 0.2} palette={palette} tone={palette.paper} />
      </> : <>
        <FadeEdge height={fade} palette={palette} tone={palette.paper} />
        <FadeEdge height={fade * 0.67} palette={palette} tone={palette.paper} />
      </>}
      <View style={{ paddingTop: top, paddingHorizontal: inset }}>{children}</View>
    </View>
  );
}
