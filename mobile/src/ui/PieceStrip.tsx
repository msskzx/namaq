import { useState } from 'react';
import { View } from 'react-native';
import { Text } from '@/ui/Text';
import { washOf, type Palette } from '@/lib/palette';
import { hereTones } from '@/lib/marks';
import { Tap } from '@/ui/Tap';

export type Piece = { from: number; to: number; label: string; on: boolean };

const HEIGHT = 44;
const GAP = 3;
const LABEL = 14;
const DIGIT = 9;

export default function PieceStrip({ pieces, count, at, palette, onPick }: { pieces: Piece[]; count: number; at?: number; palette: Palette; onPick?: (piece: Piece) => void }) {
  const [width, setWidth] = useState(0);
  if (!count || !pieces.length) return null;
  const here = hereTones(palette);
  const slot = width / count;
  const right = (n: number) => (n - 1) * slot;
  return (
    <View testID="piece-strip" onLayout={event => setWidth(event.nativeEvent.layout.width)} style={{ height: HEIGHT, marginVertical: 6 }} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      {width > 0 && pieces.map(piece => {
        const wide = (piece.to - piece.from + 1) * slot - GAP;
        const Box = onPick ? Tap : View;
        return (
          <Box key={piece.from} {...(onPick && { onPress: () => onPick(piece) })} style={{
            position: 'absolute', top: 0, bottom: 0, right: right(piece.from) + GAP / 2, width: Math.max(2, wide), borderRadius: 7,
            backgroundColor: piece.on ? here.band : washOf(palette, 'ink'), borderWidth: piece.on ? 1.5 : 0, borderColor: here.edge,
            alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
          }}>
            {wide >= piece.label.length * DIGIT + 6 && <Text style={{ fontSize: LABEL, color: palette.ink, fontWeight: piece.on ? '700' : 'normal' }}>{piece.label}</Text>}
          </Box>
        );
      })}
      {width > 0 && at !== undefined && (
        <View style={{ position: 'absolute', top: -6, bottom: -6, width: 2.5, borderRadius: 2, right: right(at) + slot / 2 - 1.25, backgroundColor: palette.ink }} />
      )}
    </View>
  );
}
