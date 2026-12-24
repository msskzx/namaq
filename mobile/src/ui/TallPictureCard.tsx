import type { ReactNode } from 'react';
import { View } from 'react-native';
import { FadeEdge } from '@/ui/FadeCut';
import { Tap } from '@/ui/Tap';
import { dark, DRAWN_ART } from '@/lib/theme';

export const TALL_WIDTH = 160;
export const TALL_SHAPE = 9 / 16;
const SHADE = 150;
const DARKER = 0.6;

export default function TallPictureCard({ picture, hint, onPress, children }: { picture: ReactNode; hint: string; onPress: () => void; children: ReactNode }) {
  return (
    <Tap onPress={onPress} accessibilityRole="link" accessibilityHint={hint} style={({ pressed }) => ({ width: TALL_WIDTH, aspectRatio: TALL_SHAPE, borderRadius: 14, overflow: 'hidden', opacity: pressed ? 0.75 : 1 })}>
      {picture}
      <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: SHADE, opacity: DARKER }}><FadeEdge height={SHADE} palette={dark} side="top" tone={DRAWN_ART.black} /></View>
      <View style={{ position: 'absolute', top: 12, left: 10, right: 10 }}>{children}</View>
    </Tap>
  );
}
