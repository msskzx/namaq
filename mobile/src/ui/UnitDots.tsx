import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const DOT = 9;
const GAP = 4;

const dotAt = (x: number, y: number) => `M${x} ${y}h${DOT}a${DOT / 2} ${DOT / 2} 0 1 0 -${DOT} 0a${DOT / 2} ${DOT / 2} 0 1 0 ${DOT} 0z`;

export default function UnitDots({ count, color }: { count: number; color: string }) {
  const [width, setWidth] = useState(0);
  const across = Math.max(1, Math.floor((width + GAP) / (DOT + GAP)));
  const rows = Math.ceil(count / across);
  return (
    <View onLayout={event => setWidth(event.nativeEvent.layout.width)} style={{ width: '100%' }} accessible={false}>
      {width > 0 && count > 0 && (
        <Svg width={width} height={rows * (DOT + GAP) - GAP}>
          <Path fill={color} d={Array.from({ length: count }, (_, i) => dotAt(width - DOT - (i % across) * (DOT + GAP), DOT / 2 + Math.floor(i / across) * (DOT + GAP))).join('')} />
        </Svg>
      )}
    </View>
  );
}
