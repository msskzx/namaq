import { useCallback, useRef, useSyncExternalStore } from 'react';
import { Platform, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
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
export const setImmersive = immersive.set;
export const useImmersive = immersive.use;

const compact = flag();
export const setCompact = compact.set;
export const useCompact = compact.use;

const SLOP = 10;
const STILL_MS = 150;
type Touch = { nativeEvent: { pageX: number; pageY: number } };
let dragged = false;
let from = { x: 0, y: 0 };
let scrolledAt = 0;
export const byFinger = () => dragged;
export function touchStarted(event?: Touch) {
  if (event) from = { x: event.nativeEvent.pageX, y: event.nativeEvent.pageY };
  if (Date.now() - scrolledAt > STILL_MS) dragged = false;
}
export function touchMoved(event?: Touch) {
  if (!event || Math.hypot(event.nativeEvent.pageX - from.x, event.nativeEvent.pageY - from.y) >= SLOP) dragged = true;
}
if (Platform.OS === 'web' && typeof window !== 'undefined') {
  window.addEventListener('wheel', () => touchMoved(), { passive: true, capture: true });
  window.addEventListener('mousedown', () => { dragged = false; }, { capture: true });
}

export function useShrinkOnScroll() {
  const last = useRef<ScrollPoint | null>(null);
  return useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
    const now = { y: contentOffset.y, maxY: Math.max(0, contentSize.height - layoutMeasurement.height) };
    scrolledAt = Date.now();
    compact.set(nextCompactBy(compact.get(), last.current ?? { y: 0, maxY: now.maxY }, now, dragged));
    last.current = now;
  }, []);
}
