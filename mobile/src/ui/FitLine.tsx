import { useState } from 'react';
import { PixelRatio, View, type StyleProp, type TextStyle } from 'react-native';
import { Text, UI_SCALE } from '@/ui/Text';
import { UI_FONT } from '@/lib/theme';

const UNBOUNDED = 10_000;
const ROUNDING = 1;

const unrounded = (fontSize: number, lineHeight: number) => ({ fontFamily: UI_FONT, fontSize: fontSize * UI_SCALE, lineHeight: lineHeight * UI_SCALE });

export function fittedSize(size: number, room: number, natural: number, grid = UI_SCALE * PixelRatio.get() * PixelRatio.getFontScale()) {
  if (natural <= 0 || room <= ROUNDING || natural <= room - ROUNDING) return size;
  return Math.floor(((size * (room - ROUNDING)) / natural) * grid) / grid;
}

export default function FitLine({ text, size, lineHeight, style, label }: { text: string; size: number; lineHeight: number; style?: StyleProp<TextStyle>; label?: string }) {
  const [room, setRoom] = useState(0);
  const [natural, setNatural] = useState(0);
  const shown = fittedSize(size, room, natural);
  return (
    <View onLayout={event => setRoom(event.nativeEvent.layout.width)} style={{ alignSelf: 'stretch', alignItems: 'center' }}>
      <View pointerEvents="none" aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}>
        <View style={{ width: UNBOUNDED, flexDirection: 'row' }}>
          <Text numberOfLines={1} onLayout={event => setNatural(event.nativeEvent.layout.width)} style={[style, unrounded(size, lineHeight)]}>{text}</Text>
        </View>
      </View>
      <Text numberOfLines={1} ellipsizeMode="clip" accessibilityLabel={label} style={[style, unrounded(shown, (lineHeight * shown) / size)]}>{text}</Text>
    </View>
  );
}
