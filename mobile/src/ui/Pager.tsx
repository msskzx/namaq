import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { FlatList, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useWebScrollEnd } from '@/lib/hooks/useWebScrollEnd';
import { useOnChange } from '@/lib/hooks/useOnChange';
import type { SharedValue } from 'react-native-reanimated';

const Hold = createContext<(held: boolean) => void>(() => {});

export const useHoldPager = () => useContext(Hold);

export function HoldPagerWhileTouched({ children }: { children: ReactNode }) {
  const hold = useHoldPager();
  return <View onTouchStart={() => hold(true)} onTouchEnd={() => hold(false)} onTouchCancel={() => hold(false)}>{children}</View>;
}

export default function Pager<T>({ data, index, onIndex, keyOf, renderPage, locked, progress }: {
  data: readonly T[]; index: number; onIndex: (index: number) => void; keyOf: (item: T) => string; locked?: boolean;
  progress?: SharedValue<number>;
  renderPage: (item: T, size: { width: number; height: number }) => ReactNode;
}) {
  const list = useRef<FlatList<T>>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [held, setHeld] = useState(false);
  const { width } = size;
  const shown = useRef(index);
  const resized = useRef(0);
  const settle = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!width) return;
    const at = Math.round(Math.abs(event.nativeEvent.contentOffset.x) / width);
    if (resized.current) {
      const fresh = Date.now() - resized.current < 600;
      resized.current = 0;
      if (fresh && at !== shown.current) { list.current?.scrollToIndex({ index: shown.current, animated: false }); return; }
    }
    if (at === shown.current || at < 0 || at >= data.length) return;
    shown.current = at;
    onIndex(at);
  }, [width, data.length, onIndex]);
  const web = useWebScrollEnd(settle, width);
  useOnChange([index, width], () => {
    if (!width || shown.current === index) return;
    const near = Math.abs(index - shown.current) === 1;
    shown.current = index;
    if (!near) progress?.set(index);
    web.moved();
    list.current?.scrollToIndex({ index, animated: near });
  });
  useOnChange([width], () => { progress?.set(shown.current); if (width) list.current?.scrollToIndex({ index: shown.current, animated: false }); });
  const layout = useCallback((_: unknown, at: number) => ({ length: width, offset: width * at, index: at }), [width]);
  return (
    <View style={{ flex: 1, direction: 'ltr' }} onLayout={event => {
      const next = event.nativeEvent.layout;
      if (width && next.width !== width) resized.current = Date.now();
      setSize({ width: next.width, height: next.height });
    }}>
      {width > 0 && <Hold.Provider value={setHeld}><FlatList ref={list} data={data} horizontal inverted pagingEnabled scrollEnabled={!held && !locked} showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
        keyExtractor={keyOf} getItemLayout={layout} initialScrollIndex={Math.min(index, data.length - 1)}
        initialNumToRender={1} maxToRenderPerBatch={2} windowSize={3} extraData={size}
        onMomentumScrollEnd={settle} onScroll={progress ? event => { progress.set(Math.abs(event.nativeEvent.contentOffset.x) / width); web.scrolled(event); } : web.scrolled} scrollEventThrottle={progress ? 16 : 32} onTouchMove={() => { resized.current = 0; }} onScrollToIndexFailed={() => {}}
        renderItem={({ item, index: at }) => <View aria-hidden={at !== index} style={{ width: size.width, height: size.height, direction: 'rtl' }}>{renderPage(item, size)}</View>} /></Hold.Provider>}
    </View>
  );
}
