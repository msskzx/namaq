import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useReaderOrientation } from './useReaderOrientation';

const locks = vi.hoisted(() => [] as number[]);
const device = vi.hoisted(() => ({ tablet: false }));
const cleanups = vi.hoisted(() => [] as (() => void)[]);

vi.mock('react-native', () => ({
  Platform: { OS: 'ios' },
  Dimensions: { get: () => ({ width: 390, height: 844 }) },
}));
vi.mock('expo-screen-orientation', () => ({
  OrientationLock: { DEFAULT: 0, PORTRAIT_UP: 3 },
  lockAsync: (to: number) => { locks.push(to); return Promise.resolve(); },
}));
vi.mock('expo-router', () => ({
  useFocusEffect: (effect: () => (() => void) | void) => {
    const cleanup = effect();
    if (cleanup) cleanups.push(cleanup);
  },
}));
vi.mock('../../ui/column', () => ({ isTablet: () => device.tablet }));
vi.mock('@shared/errors', () => ({ reportError: () => {} }));


(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function mount() {
  const Probe = () => { useReaderOrientation(); return null; };
  const root = createRoot(document.createElement('div'));
  act(() => root.render(<Probe />));
  return () => act(() => root.unmount());
}

beforeEach(() => { locks.length = 0; cleanups.length = 0; device.tablet = false; });

describe('useReaderOrientation', () => {
  it('unlocks on a phone reader and locks portrait again on leaving', () => {
    mount();
    expect(locks).toEqual([0]);
    cleanups.splice(0).forEach(cleanup => cleanup());
    expect(locks).toEqual([0, 3]);
  });

  it('keeps landscape while a second reader is stacked over the first', () => {
    mount();
    mount();
    expect(locks).toEqual([0]);
    cleanups.shift()?.();
    expect(locks).toEqual([0]);
    cleanups.shift()?.();
    expect(locks).toEqual([0, 3]);
  });

  it('leaves a tablet alone, since it already turns', () => {
    device.tablet = true;
    mount();
    expect(locks).toEqual([]);
    expect(cleanups).toEqual([]);
  });
});
