import { Image, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Text';
import { Tap } from '@/ui/Tap';
import ZoomOpen from '@/ui/ZoomOpen';
import { FadeEdge } from '@/ui/FadeCut';
import { usePageWidth } from '@/ui/column';
import { DOOR } from '@/ui/PostHead';
import { ON_PICTURE, PAGE_GUTTER, usePalette } from '@/lib/theme';
import type { Way } from '@/lib/ways';

export const DOOR_GAP = 8;
const WIDEST = 640;
const WHOLE = 25 / 14;
const FADE = 0.24;

export default function PictureDoor({ way, picture, tone, name, line }: { way: Way; tone: string; picture: number; name: string; line?: string }) {
  const palette = usePalette();
  const width = usePageWidth();
  const height = Math.round(Math.min(width, WIDEST) * DOOR.shape);
  const size = Math.min(DOOR.largest, Math.round(width * DOOR.name));
  const whole = Math.round(height * WHOLE);
  const fade = width * FADE;
  return (
    <ZoomOpen way={way}>{open => (
      <Tap onPress={open} accessibilityRole="link" accessibilityLabel={name} style={({ pressed }) => ({ marginHorizontal: -PAGE_GUTTER, minHeight: height, overflow: 'hidden', justifyContent: 'center', backgroundColor: ON_PICTURE.ground, opacity: pressed ? 0.7 : 1 })}>
        <Image source={picture} fadeDuration={0} accessible={false} style={{ position: 'absolute', top: 0, left: 0, width: whole, height: '100%' }} />
        <View style={{ maxWidth: '64%', minWidth: width - whole + 1, alignSelf: 'flex-start', paddingHorizontal: PAGE_GUTTER, paddingVertical: 8 }}>
          <View pointerEvents="none" style={[StyleSheet.absoluteFill, { top: -height, bottom: -height }]}>
            <View style={{ height: '100%', backgroundColor: tone }} />
            <View style={{ position: 'absolute', top: 0, bottom: 0, right: '100%', marginRight: -1, width: fade }}><FadeEdge side="right" height={fade} tone={tone} palette={palette} /></View>
          </View>
          <Text style={{ color: ON_PICTURE.ink, fontSize: size, lineHeight: Math.round(size * 1.42), fontWeight: '700', textAlign: 'right' }}>{name}</Text>
          {line ? <Text style={{ color: ON_PICTURE.ink, fontSize: 15, lineHeight: 22, textAlign: 'right' }}>{line}</Text> : null}
        </View>
      </Tap>
    )}</ZoomOpen>
  );
}
