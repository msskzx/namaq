import { useCallback, useEffect, useRef } from 'react';
import type { Gesture } from '@shared/readerGestures';
import type { Touch } from '@/components/MushafPageView';
import { useLatest } from './hooks/useLatest';
import type { HeldLines } from '@shared/quran/selection';

export const DOUBLE_TAP = 260;

type OnGesture = (gesture: Gesture, key: string | null, x: number, y: number, word?: number, lines?: HeldLines) => void;

export function usePageTouch(onGesture: OnGesture, waitForDouble: () => boolean, onFirstTap?: (key: string | null, word?: number) => void) {
  const handlersRef = useLatest({ onGesture, waitForDouble, onFirstTap });
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancel = useCallback(() => {
    if (pending.current) clearTimeout(pending.current);
    pending.current = null;
  }, []);
  useEffect(() => cancel, [cancel]);
  const touch = useCallback((kind: Touch, key: string | null, x: number, y: number, word?: number, lines?: HeldLines) => {
    const fire = (gesture: Gesture) => handlersRef.current.onGesture(gesture, key, x, y, word, lines);
    if (kind === 'long') return fire('long');
    if (pending.current) { cancel(); return fire('double'); }
    handlersRef.current.onFirstTap?.(key, word);
    if (!handlersRef.current.waitForDouble()) return fire('tap');
    pending.current = setTimeout(() => { pending.current = null; fire('tap'); }, DOUBLE_TAP);
  }, [cancel, handlersRef]);
  return { touch, cancel };
}
