import { useRef, useState } from 'react';
import { Pressable, type GestureResponderEvent } from 'react-native';
import { slopFor, type Slop } from './tapSize';
import { START, tabSlide } from '@/lib/tabSwipe';

const VERTICAL_SLOP = 10;
const HOVER_OPACITY = 0.85;

function point(event: GestureResponderEvent): { x: number; y: number } | null {
  const { pageX, pageY } = event.nativeEvent ?? {};
  return Number.isFinite(pageX) && Number.isFinite(pageY) && (pageX !== 0 || pageY !== 0) ? { x: pageX, y: pageY } : null;
}

export function Tap({ onPressIn, onPress, onLayout, hitSlop, style, onHoverIn, onHoverOut, disabled, ...rest }: React.ComponentProps<typeof Pressable>) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const [hovered, setHovered] = useState(false);
  const hover = hovered && !disabled ? { opacity: HOVER_OPACITY } : null;
  return (
    <Pressable {...rest} disabled={disabled}
      hitSlop={slopFor(size, hitSlop as number | Partial<Slop> | null | undefined)}
      style={typeof style === 'function' ? state => [style(state), state.pressed ? null : hover] : [style, hover]}
      onHoverIn={event => { setHovered(true); onHoverIn?.(event); }}
      onHoverOut={event => { setHovered(false); onHoverOut?.(event); }}
      onLayout={event => {
        const { width, height } = event.nativeEvent.layout;
        setSize(prev => (prev && Math.abs(prev.width - width) < 1 && Math.abs(prev.height - height) < 1 ? prev : { width, height }));
        onLayout?.(event);
      }}
      onPressIn={event => { start.current = point(event); onPressIn?.(event); }}
      onPress={onPress ? event => {
        const from = start.current, to = point(event);
        start.current = null;
        if (tabSlide.drag.get() !== 0) return;
        if (!from || !to || (Math.abs(to.x - from.x) <= START && Math.abs(to.y - from.y) <= VERTICAL_SLOP)) onPress(event);
      } : undefined} />
  );
}
