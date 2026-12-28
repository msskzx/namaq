import { useId } from 'react';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { ON_PICTURE } from '@/lib/palette';
import { useTopBarSpace } from '@/ui/TopBar';

const DARKEST = 0.62;

export default function BarShade() {
  const height = useTopBarSpace();
  const id = `shade${useId().replace(/[^A-Za-z0-9_-]/g, '')}`;
  return (
    <Svg pointerEvents="none" width="100%" height={height} style={{ position: 'absolute', left: 0, right: 0, top: 0 }}>
      <Defs><LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0" stopColor={ON_PICTURE.ground} stopOpacity={DARKEST} />
        <Stop offset="1" stopColor={ON_PICTURE.ground} stopOpacity={0} />
      </LinearGradient></Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}
