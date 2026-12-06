import { useCallback, useRef, useSyncExternalStore } from 'react';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { nextCompactBy, type ScrollPoint } from './scrollShrink';

function flag() {
  let value = false;
  const listeners = new Set<() => void>();
  const set = (next: boolean) => {
    if (next === value) return;
    value = next;
    listeners.forEach(listener => listener());
  };
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  };
  const get = () => value;
  return { set, get, use: () => useSyncExternalStore(subscribe, get) };
}

const immersive = flag();
let immersiveHolders = 0;
export function holdImmersive() {
  immersiveHolders += 1;
  immersive.set(true);
  return () => { immersiveHolders -= 1; immersive.set(immersiveHolders > 0); };
}
export const useImmersive = immersive.use;

const compact = flag();
export const setCompact = compact.set;
export const useCompact = compact.use;

let appUntil = 0;
export function appScroll(scroll: () => void, animated: boolean) {
  appUntil = Date.now() + (animated ? 900 : 500);
  scroll();
}
export const byReader = () => Date.now() > appUntil;

export function useShrinkOnScroll() {
  const last = useRef<ScrollPoint | null>(null);
  return useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
    const now = { y: contentOffset.y, maxY: Math.max(0, contentSize.height - layoutMeasurement.height) };
    compact.set(nextCompactBy(compact.get(), last.current ?? { y: 0, maxY: now.maxY }, now, byReader()));
    last.current = now;
  }, []);
}
