import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { gestureDone, replayHints } from '../moveHints';
import { useMoveHint, type MoveHintState } from './useMoveHint';

const focus = vi.hoisted(() => ({ on: true }));
const stored = vi.hoisted(() => new Map<string, unknown>());
vi.mock('expo-router', () => ({ useIsFocused: () => focus.on }));
vi.mock('react-native-reanimated', () => ({ useSharedValue: (value: number) => ({ get: () => value }) }));
vi.mock('../settings', () => {
  const setting = <T,>(key: string, fallback: T) => ({ get: () => (stored.get(key) ?? fallback) as T, set: (next: T) => { stored.set(key, next); } });
  return { hintsSeen: setting('seen', []), hintShowings: setting('showings', {}) };
});

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function mount(returns: boolean) {
  const seen = { current: undefined as unknown as MoveHintState };
  const Probe = () => { seen.current = useMoveHint({ returns }); return null; };
  const root = createRoot(document.createElement('div'));
  const render = () => act(() => root.render(<Probe />));
  render();
  return { seen, render, now: () => seen.current.now?.id ?? null };
}

const wait = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });

beforeEach(() => { vi.useFakeTimers(); focus.on = true; replayHints(); });
afterEach(() => { vi.useRealTimers(); });

describe('useMoveHint', () => {
  it('comes back after a touch that was not the gesture, three showings at most', () => {
    const { seen, now } = mount(true);
    act(() => seen.current.ask('sceneUp'));
    for (let showing = 0; showing < 3; showing++) {
      wait(10_000);
      expect(now()).toBe('sceneUp');
      act(() => seen.current.touched());
      expect(now()).toBeNull();
    }
    wait(60_000);
    expect(now()).toBeNull();
  });

  it('shows one hint a visit in a reader, and another on the next visit', () => {
    const { seen, render, now } = mount(false);
    act(() => seen.current.ask('hold'));
    wait(10_000);
    act(() => seen.current.touched());
    act(() => seen.current.ask('words'));
    wait(10_000);
    expect(now()).toBeNull();
    focus.on = false;
    render();
    focus.on = true;
    render();
    act(() => seen.current.ask('words'));
    wait(10_000);
    expect(now()).toBe('words');
  });

  it('never shows a gesture already made', () => {
    const { seen, now } = mount(false);
    gestureDone('paragraph');
    act(() => seen.current.ask('paragraph'));
    wait(10_000);
    expect(now()).toBeNull();
  });
});
