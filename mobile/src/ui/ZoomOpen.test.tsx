import { act, cloneElement, type ReactElement, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ZoomOpen from './ZoomOpen';
import { NEVER_SHOWN_MS } from '../lib/openOnce';
import { PAGE_GUTTER } from '../lib/theme';
import { personWay } from '../lib/ways';

const place = vi.hoisted(() => ({ reduced: false, os: 'ios', segments: ['(tabs)', '(home)'] as string[], links: [] as unknown[], pushed: [] as unknown[], source: undefined as unknown }));
vi.mock('react-native', () => ({
  Keyboard: { dismiss: () => {} },
  Platform: { get OS() { return place.os; } },
  View: ({ children }: { children: ReactNode }) => children,
}));
vi.mock('react-native-reanimated', () => ({ useReducedMotion: () => place.reduced }));
vi.mock('expo-router', () => {
  const Link = ({ href, push, children }: { href: unknown; push?: boolean; children: ReactElement<{ onPress: () => void }> }) => {
    place.links.push({ href, push });
    return cloneElement(children, { onPress: () => place.pushed.push(href) });
  };
  Link.AppleZoom = ({ children }: { children: ReactElement<{ style: object }> }) => {
    place.source = { ...children.props.style };
    return children;
  };
  return {
    Link,
    useSegments: () => place.segments,
    router: { push: (href: unknown) => place.pushed.push(href), canDismiss: () => false, dismissAll: () => {} },
  };
});

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const roots: (() => void)[] = [];
beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => {
  vi.advanceTimersByTime(NEVER_SHOWN_MS);
  vi.useRealTimers();
  roots.splice(0).forEach(unmount => unmount());
  place.links.length = 0;
  place.pushed.length = 0;
  place.reduced = false;
});

function show(card: { bleed?: boolean; fill?: boolean } = {}) {
  const root = createRoot(document.createElement('div'));
  let open = () => {};
  act(() => root.render(<ZoomOpen way={personWay('umar')} {...card}>{go => { open = go; return null; }}</ZoomOpen>));
  roots.push(() => act(() => root.unmount()));
  return () => open();
}

describe('ZoomOpen', () => {
  it('zooms the card into its page pushed on the stack of the tab the card sits in', () => {
    place.os = 'ios';
    place.segments = ['(tabs)', '(tarajim)'];
    show();
    expect(place.links).toEqual([{ href: { pathname: '/(tabs)/(tarajim)/person', params: { slug: 'umar' } }, push: true }]);
  });

  it('gives the zoom a card as wide as the page, so the closing page does not land on a narrower one', () => {
    place.os = 'ios';
    place.segments = ['(tabs)', '(tarajim)'];
    show({ bleed: true, fill: true });
    expect(place.source).toEqual({ flexGrow: 1, marginHorizontal: -PAGE_GUTTER, paddingHorizontal: PAGE_GUTTER });
  });

  it('opens a card pressed twice quickly once', () => {
    place.os = 'ios';
    place.segments = ['(tabs)', '(tarajim)'];
    const open = show();
    open();
    open();
    expect(place.pushed).toHaveLength(1);
  });

  it('opens the ordinary way where the zoom has no stack to stay in', () => {
    place.os = 'ios';
    place.segments = ['settings'];
    show()();
    expect(place.links).toEqual([]);
    expect(place.pushed).toHaveLength(1);
  });

  it('opens without the zoom when the reader asked the phone to reduce motion', () => {
    place.os = 'ios';
    place.segments = ['(tabs)', '(home)'];
    place.reduced = true;
    show()();
    expect(place.links).toEqual([]);
    expect(place.pushed).toHaveLength(1);
  });

  it('keeps the platform push on Android', () => {
    place.os = 'android';
    place.segments = ['(tabs)', '(home)'];
    show()();
    expect(place.links).toEqual([]);
    expect(place.pushed).toHaveLength(1);
  });
});
