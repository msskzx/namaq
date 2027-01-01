import { Image, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Text';
import { Tap } from '@/ui/Tap';
import { NameEnd } from '@/ui/NameEnd';
import ZoomOpen from '@/ui/ZoomOpen';
import { FadeEdge } from '@/ui/FadeCut';
import { usePageWidth } from '@/ui/column';
import { DOOR, useBeside } from '@/ui/PostHead';
import { ON_PICTURE, PAGE_GUTTER, usePalette } from '@/lib/theme';
import { spoken } from '@/ui/PictureLink';
import type { Way } from '@/lib/ways';

export const DOOR_GAP = 8;
const WIDEST = { beside: 640, across: 820 };
const WHOLE = 25 / 14;
const FADE = 0.24;

export default function PictureDoor({ way, picture, tone, name, line }: { way: Way; tone?: string; picture: number; name: string; line?: string }) {
  const palette = usePalette();
  const width = usePageWidth();
  const height = Math.round(Math.min(width, tone ? WIDEST.beside : WIDEST.across) * DOOR.shape);
  const size = Math.min(DOOR.largest, Math.round(width * DOOR.name));
  const whole = Math.round(height * WHOLE);
  const fade = width * FADE;
  const beside = useBeside();
  const words = (ink: string, quiet: string) => (
    <>
      <NameEnd><Text style={{ color: ink, fontSize: size, lineHeight: Math.round(size * 1.42), fontWeight: '700', textAlign: 'right' }}>{name}</Text></NameEnd>
      {line ? <Text style={{ color: quiet, fontSize: 14, lineHeight: 28, marginTop: 2, textAlign: 'right' }}>{line}</Text> : null}
    </>
  );
  return (
    <ZoomOpen way={way} bleed>{open => (
      <Tap onPress={open} accessibilityRole="link" accessibilityLabel={spoken(name, line)} style={({ pressed }) => ({ marginHorizontal: -PAGE_GUTTER, opacity: pressed ? 0.7 : 1 })}>
        <View style={{ minHeight: height, overflow: 'hidden', justifyContent: 'center', backgroundColor: tone && !beside ? tone : ON_PICTURE.ground }}>
          <Image source={picture} fadeDuration={0} accessible={false} style={{ position: 'absolute', top: 0, left: 0, width: tone ? whole : '100%', height: '100%' }} />
          <View style={{ maxWidth: '64%', minWidth: tone ? width - whole + 1 : 0, alignSelf: 'flex-start', paddingHorizontal: PAGE_GUTTER, paddingVertical: 8 }}>
            {tone ? <View pointerEvents="none" style={[StyleSheet.absoluteFill, { top: -height, bottom: -height }]}>
              <View style={{ height: '100%', backgroundColor: tone }} />
              <View style={{ position: 'absolute', top: 0, bottom: 0, right: '100%', marginRight: -1, width: fade }}><FadeEdge side="right" height={fade} tone={tone} palette={palette} /></View>
            </View> : null}
            {beside ? words(ON_PICTURE.ink, ON_PICTURE.ink) : null}
          </View>
        </View>
        {beside ? null : <View style={{ paddingHorizontal: PAGE_GUTTER, paddingVertical: 8 }}>{words(palette.ink, palette.muted)}</View>}
      </Tap>
    )}</ZoomOpen>
  );
}
