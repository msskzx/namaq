import { useCallback, useState, type ReactNode } from 'react';
import { FlatList, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import Card, { CARD_PAD } from '@/ui/Card';
import { useWebScrollEnd } from '@/lib/hooks/useWebScrollEnd';
import type { Palette } from '@/lib/theme';

export const SWIPE_GAP = 8;
export const SWIPE_PEEK = CARD_PAD - 2;

export default function SwipeCards<T>({ data, keyOf, label, palette, onIndex, onPress, renderCard }: {
  data: readonly T[]; keyOf: (item: T) => string; label: (item: T) => string; palette: Palette;
  onIndex?: (index: number) => void; onPress?: (item: T) => void;
  renderCard: (item: T) => ReactNode;
}) {
  const [width, setWidth] = useState(0);
  const [heights, setHeights] = useState<Record<string, number>>({});
  const card = Math.max(0, width - SWIPE_PEEK - SWIPE_GAP);
  const step = card + SWIPE_GAP;
  const tallest = Math.max(0, ...Object.values(heights));
  const settle = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (step > 0) onIndex?.(Math.round(Math.abs(event.nativeEvent.contentOffset.x) / step));
  }, [step, onIndex]);
  const web = useWebScrollEnd(settle, step);
  const measured = (key: string, height: number) => setHeights(now => (now[key] === height ? now : { ...now, [key]: height }));
  return (
    <View style={{ direction: 'ltr' }} onLayout={event => setWidth(event.nativeEvent.layout.width)}>
      {width > 0 && <FlatList data={data} horizontal inverted showsHorizontalScrollIndicator={false}
        snapToInterval={step} decelerationRate="fast" disableIntervalMomentum
        keyExtractor={keyOf} initialNumToRender={data.length} extraData={tallest}
        ItemSeparatorComponent={() => <View style={{ width: SWIPE_GAP }} />}
        onMomentumScrollEnd={settle} onScroll={web.scrolled} scrollEventThrottle={32}
        renderItem={({ item }) => (
          <View style={{ width: card, direction: 'rtl' }}>
            <Card palette={palette} pad={0} clip style={{ minHeight: tallest || undefined }} onLayout={event => measured(keyOf(item), event.nativeEvent.layout.height)} onPress={onPress && (() => onPress(item))}
              accessibilityRole={onPress ? 'link' : undefined} accessibilityLabel={label(item)}>
              <View style={{ flex: 1 }}>{renderCard(item)}</View>
            </Card>
          </View>
        )} />}
    </View>
  );
}
