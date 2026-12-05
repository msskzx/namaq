import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { Animated, PanResponder, Platform, ScrollView, View } from 'react-native';
import { Tap } from '@/ui/Tap';
import { CARD, type Palette } from '@/lib/theme';
import { useOnChange } from '@/lib/hooks/useOnChange';

export type DrawerRest = 'up' | 'half' | 'down';

const REST_NAMES: Record<DrawerRest, string> = { up: 'مرفوع', half: 'في الوسط', down: 'منزَل، الصورة كلها ظاهرة' };
const FLICK = 0.3;
const FLICK_REACH = 160;
const KEEP_ABOVE = 12;

export type DrawerSpot = { y: number };

export default function DrawerSheet({ low, high, floor, bottom = 0, raised = false, keep, onRest, palette, children }: {
  low: number; high: number;
  floor?: number;
  keep?: DrawerSpot;
  raised?: boolean;
  onRest?: (rest: DrawerRest) => void;
  bottom?: number; palette: Palette; children: React.ReactNode;
}) {
  const stops = useMemo(() => {
    const half = Math.max(0, low - high);
    return { up: 0, half, down: floor === undefined ? half : Math.max(half, floor - high) };
  }, [low, high, floor]);
  const [y] = useState(() => new Animated.Value(stops.half));
  const [rest, setRest] = useState<DrawerRest>('half');
  useOnChange([stops.half, stops.down], () => { y.setValue(stops[rest]); });
  const settle = (to: DrawerRest) => {
    setRest(to);
    onRest?.(to);
    Animated.timing(y, { toValue: stops[to], duration: 260, useNativeDriver: false }).start();
  };
  useOnChange([raised], () => { if (raised) settle('up'); else if (rest === 'up') settle('half'); });
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  useOnChange([keep], () => {
    if (!keep) return;
    if (rest === 'down') settle('half');
    scroll.current?.scrollTo({ y: Math.max(0, keep.y - KEEP_ABOVE), animated: true });
  });
  const nearest = (to: number) => (['up', 'half', 'down'] as const).reduce((best, each) => (Math.abs(stops[each] - to) < Math.abs(stops[best] - to) ? each : best));
  const pan = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, move) => Math.abs(move.dy) > 6,
    onPanResponderMove: (_, move) => y.setValue(Math.min(stops.down, Math.max(0, stops[rest] + move.dy))),
    onPanResponderRelease: (_, move) => settle(nearest(stops[rest] + move.dy + (Math.abs(move.vy) > FLICK ? Math.sign(move.vy) * FLICK_REACH : 0))),
  }), [stops, rest]); // eslint-disable-line react-hooks/exhaustive-deps
  const next: DrawerRest = rest === 'half' ? 'up' : 'half';
  return (
    <Animated.View style={{ position: 'absolute', left: 0, right: 0, top: high, bottom: 0, transform: [{ translateY: y }],
      backgroundColor: palette.card, borderTopLeftRadius: CARD.borderRadius * 1.6, borderTopRightRadius: CARD.borderRadius * 1.6, borderTopWidth: 1, borderColor: palette.rule }}>
      <View {...pan.panHandlers}>
        <Tap onPress={() => settle(next)} accessibilityRole={Platform.OS === 'ios' && floor !== undefined ? 'adjustable' : 'button'} accessibilityLabel={next === 'up' ? 'ارفع اللوح' : rest === 'up' ? 'أنزل اللوح' : 'افتح اللوح'}
          accessibilityState={{ expanded: rest === 'up' }}
          accessibilityValue={{ text: REST_NAMES[rest] }}
          accessibilityActions={[{ name: 'increment', label: 'ارفع اللوح' }, { name: 'decrement', label: 'أنزل اللوح' }]}
          onAccessibilityAction={({ nativeEvent }) => settle(nativeEvent.actionName === 'increment' ? (rest === 'down' ? 'half' : 'up') : rest === 'up' || floor === undefined ? 'half' : 'down')}
          style={{ height: 32, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 44, height: 5, borderRadius: 3, backgroundColor: palette.rule }} />
        </Tap>
      </View>
      <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" scrollEnabled={rest !== 'down'} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: bottom + stops[rest], gap: 12 }}>
        {children}
      </ScrollView>
    </Animated.View>
  );
}
