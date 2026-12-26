import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/ui/Text';
import { Tap } from '@/ui/Tap';
import ZoomOpen from '@/ui/ZoomOpen';
import { FadeEdge } from '@/ui/FadeCut';
import { usePageWidth } from '@/ui/column';
import { DOOR_GAP } from '@/ui/PictureDoor';
import { ON_PICTURE, PAGE_GUTTER, usePalette } from '@/lib/theme';
import type { Way } from '@/lib/ways';

export const TILE_SHAPE = 3 / 4;
const FOUR_FROM = 600;
const VEIL = 0.9;
const VEIL_FADE = 0.3;
const WIDE_HEIGHT = 0.86;
const WIDE_FADE = 0.32;
const NAME = 0.13;
const SMALL = 0.068;
const LARGER = 1.15;

export const useTileColumns = () => (usePageWidth() >= FOUR_FROM ? 4 : 2);

export const inRows = <T,>(items: readonly T[], columns: number): T[][] =>
  Array.from({ length: Math.ceil(items.length / columns) }, (_, row) => items.slice(row * columns, (row + 1) * columns));

export function TileRow({ children }: { children: ReactNode }) {
  return <View style={{ flexDirection: 'row', gap: DOOR_GAP, marginHorizontal: -PAGE_GUTTER }}>{children}</View>;
}

export default function PictureTile({ way, picture, tone, wide = false, over, name, line, label }: { way: Way; picture: ReactNode; tone: string; wide?: boolean; over?: string; name: string; line?: string; label?: string }) {
  const palette = usePalette();
  const columns = useTileColumns();
  const width = (usePageWidth() - DOOR_GAP * (columns - 1)) / columns;
  const words = (text: string, share: number, bold = false) => (
    <Text maxFontSizeMultiplier={LARGER} style={{ color: ON_PICTURE.ink, fontSize: width * share, lineHeight: width * share * 1.4, fontWeight: bold ? '700' : '400', textAlign: 'center' }}>{text}</Text>
  );
  return (
    <ZoomOpen way={way}>{open => (
      <Tap onPress={open} accessibilityRole="link" accessibilityLabel={label} style={({ pressed }) => ({ width, aspectRatio: TILE_SHAPE, overflow: 'hidden', backgroundColor: tone, opacity: pressed ? 0.7 : 1 })}>
        {wide ? (
          <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: width * WIDE_HEIGHT }}>
            {picture}
            <View style={{ position: 'absolute', top: -1, left: 0, right: 0, height: 3, backgroundColor: tone }} />
            <FadeEdge side="top" height={width * WIDE_FADE} tone={tone} palette={palette} />
          </View>
        ) : picture}
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, paddingTop: 12, paddingHorizontal: 8 }}>
          <View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: VEIL }]}>
            <View style={{ height: '100%', backgroundColor: tone }} />
            <View style={{ height: width * VEIL_FADE }}><FadeEdge side="top" height={width * VEIL_FADE} tone={tone} palette={palette} /></View>
          </View>
          {over ? words(over, SMALL) : null}
          {words(name, NAME, true)}
          {line ? words(line, SMALL) : null}
        </View>
      </Tap>
    )}</ZoomOpen>
  );
}
