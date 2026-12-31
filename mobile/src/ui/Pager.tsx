import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { FlatList, Platform, View, type NativeScrollEvent, type NativeSyntheticEvent, type ViewProps } from 'react-native';
import { useWebScrollEnd } from '@/lib/hooks/useWebScrollEnd';
import { useOnChange } from '@/lib/hooks/useOnChange';
import type { SharedValue } from 'react-native-reanimated';

const Hold = createContext<(held: boolean) => void>(() => {});

export const useHoldPager = () => useContext(Hold);

export function HoldPagerWhileTouched({ on = true, ...view }: ViewProps & { on?: boolean }) {
  const hold = useHoldPager();
  return <View {...view} onTouchStart={() => hold(on)} onTouchEnd={() => hold(false)} onTouchCancel={() => hold(false)} />;
}

export default function Pager<T>({ data, index, onIndex, keyOf, renderPage, locked, still, progress, peek = 0, vertical = false }: {
  data: readonly T[]; index: number; onIndex: (index: number) => void; keyOf: (item: T) => string; locked?: boolean; still?: boolean; peek?: number; vertical?: boolean;
  progress?: SharedValue<number>;
  renderPage: (item: T, size: { width: number; height: number }) => ReactNode;
}) {
  const list = useRef<FlatList<T>>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [held, setHeld] = useState(false);
  const width = size.width > peek ? size.width - peek : 0;
  const step = vertical ? size.height : width;
  const passed = useCallback(({ contentOffset: { x, y } }: NativeScrollEvent) => Math.abs(vertical ? y : x), [vertical]);
  const shown = useRef(index);
  const resized = useRef(0);
  const settle = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!step) return;
    const at = Math.round(passed(event.nativeEvent) / step);
    if (resized.current) {
      const fresh = Date.now() - resized.current < 600;
      resized.current = 0;
      if (fresh && at !== shown.current) { list.current?.scrollToIndex({ index: shown.current, animated: false }); return; }
    }
    if (at === shown.current || at < 0 || at >= data.length) return;
    shown.current = at;
    onIndex(at);
  }, [step, passed, data.length, onIndex]);
  const web = useWebScrollEnd(settle, step, passed);
  useOnChange([index, step], () => {
    if (!step || shown.current === index) return;
    const near = !still && Math.abs(index - shown.current) === 1;
    shown.current = index;
    if (!near) progress?.set(index);
    web.moved();
    list.current?.scrollToIndex({ index, animated: near });
  });
  useOnChange([step], () => { progress?.set(shown.current); if (step) list.current?.scrollToIndex({ index: shown.current, animated: false }); });
  const layout = useCallback((_: unknown, at: number) => ({ length: step, offset: step * at, index: at }), [step]);
  const all = peek > 0 ? data.length : 0;
  return (
    <View style={{ flex: 1, direction: 'ltr' }} onLayout={event => {
      const next = event.nativeEvent.layout;
      if (vertical ? size.height && next.height !== size.height : size.width && next.width !== size.width) resized.current = Date.now();
      setSize({ width: next.width, height: next.height });
    }}>
      {step > 0 && <Hold.Provider value={setHeld}><FlatList ref={list} data={data} horizontal={!vertical} inverted={!vertical} pagingEnabled={!peek || Platform.OS === 'web'} snapToInterval={peek ? width : undefined} decelerationRate={peek ? 'fast' : undefined} disableIntervalMomentum={peek > 0} scrollEnabled={!held && !locked} showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
        keyExtractor={keyOf} getItemLayout={layout} initialScrollIndex={Math.min(index, data.length - 1)}
        initialNumToRender={all || 1} maxToRenderPerBatch={all || 2} windowSize={all ? 2 * all + 1 : 3} extraData={size}
        ListFooterComponent={peek ? <View style={{ width: peek }} /> : undefined}
        onMomentumScrollEnd={settle} onScroll={progress ? event => { progress.set(passed(event.nativeEvent) / step); web.scrolled(event); } : web.scrolled} scrollEventThrottle={progress ? 16 : 32} onTouchMove={() => { resized.current = 0; }} onScrollToIndexFailed={() => {}}
        renderItem={({ item, index: at }) => <View collapsable={false} aria-hidden={at !== index} style={{ width, height: size.height, direction: 'rtl' }}>{renderPage(item, { width, height: size.height })}</View>} /></Hold.Provider>}
    </View>
  );
}
