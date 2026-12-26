import { useState } from 'react';
import { View, type GestureResponderEvent } from 'react-native';
import { filled, partAt, timeAt, type FilmParts } from '@shared/video/filmBar';
import type { Palette } from '@/lib/theme';
import { HoldTabSwipe } from '@/ui/TabSwipe';
import { MIN_TAP } from '@/ui/tapSize';

const THICK = 5;

export default function FilmBar({ parts, at, onSeek, label, name, palette }: {
  parts: FilmParts; at: number; onSeek: (at: number) => void; label: string; name: (part: number) => string; palette: Palette;
}) {
  const [width, setWidth] = useState(0);
  const part = partAt(parts, at);
  const move = (event: GestureResponderEvent) => { if (width) onSeek(timeAt(parts, 1 - event.nativeEvent.locationX / width)); };
  const step = (to: number) => { if (parts.starts[to] !== undefined) onSeek(parts.starts[to]); };
  return (
    <HoldTabSwipe>
      <View accessible accessibilityRole="adjustable" accessibilityLabel={label} accessibilityValue={{ text: name(part) }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]} onAccessibilityAction={event => step(event.nativeEvent.actionName === 'increment' ? part + 1 : part - 1)}
        onLayout={event => setWidth(event.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true} onResponderTerminationRequest={() => false} onResponderGrant={move} onResponderMove={move}
        style={{ height: MIN_TAP, justifyContent: 'center' }}>
        <View pointerEvents="none" style={{ direction: 'rtl', flexDirection: 'row', gap: 4 }}>
          {parts.starts.map((start, i) => (
            <View key={start} style={{ flex: 1, height: THICK, borderRadius: THICK / 2, overflow: 'hidden' }}>
              <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: palette.muted, opacity: 0.55 }} />
              <View style={{ height: THICK, width: `${filled(parts, i, at) * 100}%`, backgroundColor: palette.ink }} />
            </View>
          ))}
        </View>
      </View>
    </HoldTabSwipe>
  );
}
