import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { PICTURE_SHAPE } from '@shared/stories/chapterPictures';
import { Text } from '@/ui/Text';
import { Tap } from '@/ui/Tap';
import ZoomOpen from '@/ui/ZoomOpen';
import { FadeEdge } from '@/ui/FadeCut';
import { usePageWidth } from '@/ui/column';
import { DOOR_GAP } from '@/ui/PictureDoor';
import { ON_PICTURE, PAGE_GUTTER, usePalette } from '@/lib/theme';
import type { Way } from '@/lib/ways';

export const TALL_TILE = 3 / 4;
const FOUR_FROM = 600;
const VEIL = 0.9;
const VEIL_FADE = 0.3;
const FOOT_FADE = 0.22;
const TALL_NAME = 0.13;
const FOOT_NAME = 0.096;
const SMALL = 0.068;
const LARGER = 1.15;

export const useTileColumns = () => (usePageWidth() >= FOUR_FROM ? 4 : 2);

export const inRows = <T,>(items: readonly T[], columns: number): T[][] =>
  Array.from({ length: Math.ceil(items.length / columns) }, (_, row) => items.slice(row * columns, (row + 1) * columns));

export function TileRow({ children }: { children: ReactNode }) {
  return <View style={{ flexDirection: 'row', gap: DOOR_GAP, marginHorizontal: -PAGE_GUTTER }}>{children}</View>;
}

export default function PictureTile({ way, picture, tone, tall = false, over, name, line, label }: { way: Way; picture: ReactNode; tone: string; tall?: boolean; over?: string; name: string; line?: string; label?: string }) {
  const palette = usePalette();
  const columns = useTileColumns();
  const width = (usePageWidth() - DOOR_GAP * (columns - 1)) / columns;
  const words = (text: string, share: number, bold = false) => (
    <Text maxFontSizeMultiplier={tall ? LARGER : undefined} style={{ color: ON_PICTURE.ink, fontSize: width * share, lineHeight: width * share * 1.4, fontWeight: bold ? '700' : '400', textAlign: tall ? 'center' : 'right' }}>{text}</Text>
  );
  const text = <>{over ? words(over, SMALL) : null}{words(name, tall ? TALL_NAME : FOOT_NAME, true)}{line ? words(line, SMALL) : null}</>;
  return (
    <View style={{ width }}>
      <ZoomOpen way={way} fill>{open => (
        <Tap onPress={open} accessibilityRole="link" accessibilityLabel={label} style={({ pressed }) => ({ flexGrow: 1, overflow: 'hidden', backgroundColor: tone, opacity: pressed ? 0.7 : 1 })}>
          <View style={{ width: '100%', aspectRatio: tall ? TALL_TILE : PICTURE_SHAPE }}>
            {picture}
            {tall ? null : <FadeEdge height={width * FOOT_FADE} tone={tone} palette={palette} />}
          </View>
          <View style={tall ? { position: 'absolute', top: 0, left: 0, right: 0, paddingTop: 12, paddingHorizontal: 8 } : { paddingHorizontal: 12, paddingBottom: 10 }}>
            {tall ? (
              <View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: VEIL }]}>
                <View style={{ height: '100%', backgroundColor: tone }} />
                <View style={{ height: width * VEIL_FADE }}><FadeEdge side="top" height={width * VEIL_FADE} tone={tone} palette={palette} /></View>
              </View>
            ) : null}
            {text}
          </View>
        </Tap>
      )}</ZoomOpen>
    </View>
  );
}
