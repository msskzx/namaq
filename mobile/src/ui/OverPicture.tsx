import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useInsideCard } from '@/ui/cardContext';
import { Tap } from '@/ui/Tap';
import { DRAWN_ART, ON_PICTURE, PAGE_GUTTER } from '@/lib/theme';

const FADE = 52;
const ROOM_ABOVE = 24;

export default function OverPicture({ open, children }: { open?: { onPress: () => void; label: string }; children: (color: string) => React.ReactNode }) {
  const id = `over${useId().replace(/[^A-Za-z0-9_-]/g, '')}`;
  const side = useInsideCard() ? 0 : -PAGE_GUTTER;
  const words = <View style={{ paddingHorizontal: PAGE_GUTTER, paddingTop: ROOM_ABOVE }}>{children(ON_PICTURE.ink)}</View>;
  return (
    <View pointerEvents={open ? 'box-none' : 'none'} style={{ position: 'absolute', top: 0, left: side, right: side, zIndex: 1, paddingBottom: FADE }}>
      <Svg pointerEvents="none" width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs><LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={DRAWN_ART.black} stopOpacity={0.78} /><Stop offset="0.6" stopColor={DRAWN_ART.black} stopOpacity={0.66} /><Stop offset="1" stopColor={DRAWN_ART.black} stopOpacity={0} />
        </LinearGradient></Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
      {open ? <Tap onPress={open.onPress} accessibilityRole="button" accessibilityLabel={open.label} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>{words}</Tap> : words}
    </View>
  );
}
