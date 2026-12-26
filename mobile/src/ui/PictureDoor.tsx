import type { ReactNode } from 'react';
import { Image, StyleSheet, useWindowDimensions, View } from 'react-native';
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
const VEIL = 0.94;
const FADE = 0.42;
const WHOLE_FADE = 0.24;

function WholePicture({ file, width, height }: { file: number; width: number; height: number }) {
  const wide = Math.round(height * WHOLE);
  return Array.from({ length: Math.ceil(width / wide) }, (_, at) => (
    <Image key={at} source={file} fadeDuration={0} accessible={false} style={{ position: 'absolute', top: 0, left: at * (wide - 1), width: wide, height, transform: at % 2 ? [{ scaleX: -1 }] : undefined }} />
  ));
}

export default function PictureDoor({ way, picture, tone, over, name, line, label = name }: { way: Way; tone: string; picture: number | ((shape: number) => ReactNode); over?: string; name: string; line?: string; label?: string }) {
  const palette = usePalette();
  const width = usePageWidth();
  const { fontScale } = useWindowDimensions();
  const height = Math.round(Math.min(width, WIDEST) * DOOR.shape);
  const size = Math.min(DOOR.largest, Math.round(width * DOOR.name));
  const fade = width * (typeof picture === 'function' ? FADE : WHOLE_FADE);
  const small = (text: string) => <Text style={{ color: ON_PICTURE.ink, fontSize: 15, lineHeight: 22, textAlign: 'right' }}>{text}</Text>;
  return (
    <ZoomOpen way={way}>{open => (
      <Tap onPress={open} accessibilityRole="link" accessibilityLabel={label} style={({ pressed }) => ({ marginHorizontal: -PAGE_GUTTER, minHeight: height, overflow: 'hidden', justifyContent: 'center', backgroundColor: ON_PICTURE.ground, opacity: pressed ? 0.7 : 1 })}>
        <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, justifyContent: 'center' }}>{typeof picture === 'function' ? picture(width / (height * Math.max(1, fontScale))) : <WholePicture file={picture} width={width} height={height} />}</View>
        <View style={{ maxWidth: typeof picture === 'function' ? '78%' : '58%', minWidth: typeof picture === 'function' ? undefined : width - height * WHOLE, alignSelf: 'flex-start', paddingHorizontal: PAGE_GUTTER, paddingVertical: 8 }}>
          <View pointerEvents="none" style={[StyleSheet.absoluteFill, { top: -height, bottom: -height, opacity: VEIL }]}>
            <View style={{ height: '100%', backgroundColor: tone }} />
            <View style={{ position: 'absolute', top: 0, bottom: 0, right: '100%', marginRight: -1, width: fade }}><FadeEdge side="right" height={fade} tone={tone} palette={palette} /></View>
          </View>
          {over ? small(over) : null}
          <Text style={{ color: ON_PICTURE.ink, fontSize: size, lineHeight: Math.round(size * 1.42), fontWeight: '700', textAlign: 'right' }}>{name}</Text>
          {line ? small(line) : null}
        </View>
      </Tap>
    )}</ZoomOpen>
  );
}
