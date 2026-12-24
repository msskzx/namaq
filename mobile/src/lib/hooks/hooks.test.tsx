import { act, StrictMode, useEffect, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useAdjustOn } from './useAdjustOn';
import { useAfter } from './useAfter';
import { useBeforePaint } from './useBeforePaint';
import { useCarried } from './useCarried';
import { useDebounced } from './useDebounced';
import { useDelayedFlag } from './useDelayedFlag';
import { useLatest } from './useLatest';
import { useLatestRun } from './useLatestRun';
import { useLater } from './useLater';
import { useLiftInto } from './useLiftInto';
import { useLoaded } from './useLoaded';
import { useNow } from './useNow';
import { useOnChange } from './useOnChange';
import { useOnLeave } from './useOnLeave';
import { useSearch, useTextSearch } from './useSearch';
import { useWindowEvent } from './useWindowEvent';
import { useWhileOpen } from './useWhileOpen';
import { SCROLL_QUIET_MS, useWebScrollEnd } from './useWebScrollEnd';

const platform = vi.hoisted(() => ({ OS: 'web' }));
vi.mock('react-native', () => ({ Platform: platform }));
const reported = vi.hoisted(() => [] as string[]);
vi.mock('@shared/errors', () => ({ reportError: (where: string) => { reported.push(where); } }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function mount<P, R>(hook: (props: P) => R, props: P) {
  const seen: { current: R } = { current: undefined as R };
  const Probe = (input: P) => { seen.current = hook(input); return null; };
  const root: Root = createRoot(document.createElement('div'));
  act(() => root.render(<Probe {...(props as P & object)} />));
  return {
    seen,
    rerender: (next: P) => act(() => root.render(<Probe {...(next as P & object)} />)),
    unmount: () => act(() => root.unmount()),
  };
}

const wait = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });

beforeEach(() => { vi.useFakeTimers(); platform.OS = 'web'; });
afterEach(() => { vi.useRealTimers(); });

describe('useDebounced', () => {
  it('keeps the old value until the new one has held still', () => {
    const view = mount(({ value }: { value: string }) => useDebounced(value, 150), { value: 'a' });
    view.rerender({ value: 'ab' });
    wait(100);
    view.rerender({ value: 'abc' });
    wait(100);
    expect(view.seen.current).toBe('a');
    wait(50);
    expect(view.seen.current).toBe('abc');
  });

  it('leaves no timer behind after unmount', () => {
    const view = mount(({ value }: { value: string }) => useDebounced(value, 150), { value: 'a' });
    view.rerender({ value: 'ab' });
    view.unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('useDelayedFlag', () => {
  type Props = { on: boolean; key: string };
  const useFlag = ({ on, key }: Props) => useDelayedFlag(on, 800, key);

  it('stays off until the state has lasted the whole delay', () => {
    const view = mount(useFlag, { on: true, key: 'a' });
    expect(view.seen.current).toBe(false);
    wait(799);
    expect(view.seen.current).toBe(false);
    wait(1);
    expect(view.seen.current).toBe(true);
  });

  it('starts the wait again when the state stops and starts for the same key', () => {
    const view = mount(useFlag, { on: true, key: 'a' });
    wait(800);
    view.rerender({ on: false, key: 'a' });
    view.rerender({ on: true, key: 'a' });
    expect(view.seen.current).toBe(false);
    wait(800);
    expect(view.seen.current).toBe(true);
  });

  it('starts the wait again for a new key', () => {
    const view = mount(useFlag, { on: true, key: 'a' });
    wait(800);
    view.rerender({ on: true, key: 'b' });
    expect(view.seen.current).toBe(false);
  });
});

describe('useNow', () => {
  it('moves forward on each tick and stops after unmount', () => {
    const view = mount(() => useNow(1000), {});
    const first = view.seen.current;
    wait(1000);
    expect(view.seen.current).toBeGreaterThan(first);
    view.unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('useAfter', () => {
  it('runs the latest callback once, after the delay', () => {
    const early = vi.fn();
    const late = vi.fn();
    const view = mount(({ run }: { run: () => void }) => useAfter(400, run), { run: early });
    view.rerender({ run: late });
    wait(400);
    expect(early).not.toHaveBeenCalled();
    expect(late).toHaveBeenCalledTimes(1);
  });

  it('does not run after unmount', () => {
    const run = vi.fn();
    const view = mount(() => useAfter(400, run), {});
    view.unmount();
    wait(400);
    expect(run).not.toHaveBeenCalled();
  });
});

describe('useWebScrollEnd', () => {
  const PAGE = 440;
  const scroll = (x: number, shownWidth = PAGE) => ({ nativeEvent: { contentOffset: { x, y: 0 }, layoutMeasurement: { width: shownWidth, height: 800 } } }) as never;

  it('settles once on the last position after scrolling stops', () => {
    const settle = vi.fn();
    const view = mount(() => useWebScrollEnd(settle, PAGE), {});
    view.seen.current.scrolled(scroll(PAGE / 2));
    view.seen.current.scrolled(scroll(PAGE));
    wait(SCROLL_QUIET_MS);
    expect(settle).toHaveBeenCalledTimes(1);
    expect(settle.mock.calls[0][0].nativeEvent.contentOffset.x).toBe(PAGE);
  });

  it('does not settle after unmount', () => {
    const settle = vi.fn();
    const view = mount(() => useWebScrollEnd(settle, PAGE), {});
    view.seen.current.scrolled(scroll(PAGE));
    view.unmount();
    wait(SCROLL_QUIET_MS);
    expect(settle).not.toHaveBeenCalled();
  });

  it('does not settle on a scroll the browser sends after unmount, as when a removed pager drops to offset 0', () => {
    const settle = vi.fn();
    const view = mount(() => useWebScrollEnd(settle, PAGE), {});
    view.unmount();
    view.seen.current.scrolled(scroll(0));
    wait(SCROLL_QUIET_MS);
    expect(settle).not.toHaveBeenCalled();
  });

  it('does not settle while a slide is between two pages, as when a slow frame pauses a programmatic slide', () => {
    const settle = vi.fn();
    const view = mount(() => useWebScrollEnd(settle, PAGE), {});
    view.seen.current.scrolled(scroll(PAGE * 2.3));
    wait(SCROLL_QUIET_MS);
    expect(settle).not.toHaveBeenCalled();
    view.seen.current.scrolled(scroll(PAGE * 3));
    wait(SCROLL_QUIET_MS);
    expect(settle.mock.calls.map(([event]) => event.nativeEvent.contentOffset.x)).toEqual([PAGE * 3]);
  });

  it('drops a settle pending from an earlier scroll once the app moves the pager itself, so the old page does not win', () => {
    const settle = vi.fn();
    const view = mount(() => useWebScrollEnd(settle, PAGE), {});
    view.seen.current.scrolled(scroll(PAGE * 2));
    view.seen.current.moved();
    wait(SCROLL_QUIET_MS);
    expect(settle).not.toHaveBeenCalled();
  });

  it('does not settle when the list is hidden, as when a page opens over it and the browser drops its offset to 0', () => {
    const settle = vi.fn();
    const view = mount(() => useWebScrollEnd(settle, PAGE), {});
    view.seen.current.scrolled(scroll(0, 0));
    wait(SCROLL_QUIET_MS);
    expect(settle).not.toHaveBeenCalled();
  });

  it('leaves native scrolling to onMomentumScrollEnd', () => {
    platform.OS = 'ios';
    const settle = vi.fn();
    const view = mount(() => useWebScrollEnd(settle, PAGE), {});
    view.seen.current.scrolled(scroll(PAGE));
    wait(SCROLL_QUIET_MS);
    expect(settle).not.toHaveBeenCalled();
  });
});

describe('useAdjustOn', () => {
  it('sets state in the same render the key changes, so no frame shows the old state', () => {
    const committed: string[] = [];
    const useLinked = ({ link }: { link: string }) => {
      const [lit, setLit] = useState('none');
      useAdjustOn([link], () => setLit(link));
      useEffect(() => { committed.push(lit); });
      return lit;
    };
    const view = mount(useLinked, { link: 'a' });
    view.rerender({ link: 'b' });
    expect(committed).toEqual(['a', 'b']);
  });

  it('leaves state the person changed alone while the key holds', () => {
    let set: (value: string) => void = () => {};
    const view = mount(({ link }: { link: string }) => {
      const [lit, setLit] = useState('none');
      set = setLit;
      useAdjustOn([link], () => setLit(link));
      return lit;
    }, { link: 'a' });
    act(() => set('tapped'));
    view.rerender({ link: 'a' });
    expect(view.seen.current).toBe('tapped');
  });
});

describe('useOnChange', () => {
  it('runs once on the first draw and again only when a dependency changes', () => {
    const run = vi.fn();
    const view = mount(({ at }: { at: number }) => useOnChange([at], () => run(at)), { at: 1 });
    view.rerender({ at: 1 });
    view.rerender({ at: 2 });
    expect(run.mock.calls).toEqual([[1], [2]]);
  });

  it('calls the callback of the latest render, not a stale one', () => {
    const seen: string[] = [];
    const view = mount(({ at, label }: { at: number; label: string }) => useOnChange([at], () => seen.push(label)), { at: 1, label: 'first' });
    view.rerender({ at: 1, label: 'second' });
    view.rerender({ at: 2, label: 'third' });
    expect(seen).toEqual(['first', 'third']);
  });
});

describe('useBeforePaint', () => {
  it('runs once on the first draw and again only when a dependency changes', () => {
    const run = vi.fn();
    const view = mount(({ at }: { at: number }) => useBeforePaint([at], () => run(at)), { at: 1 });
    view.rerender({ at: 1 });
    view.rerender({ at: 2 });
    expect(run.mock.calls).toEqual([[1], [2]]);
  });

  it('runs before the effects that run after the draw, even ones written above it', () => {
    const order: string[] = [];
    mount(() => {
      useEffect(() => { order.push('after the draw'); }, []);
      useBeforePaint([], () => order.push('before the draw'));
    }, {});
    expect(order).toEqual(['before the draw', 'after the draw']);
  });
});

describe('useOnChange under StrictMode', () => {
  it('runs again after React unmounts and remounts the effects, so a job started on mount is not lost', () => {
    const run = vi.fn();
    const Probe = () => { useOnChange([], run); return null; };
    const root = createRoot(document.createElement('div'));
    act(() => root.render(<StrictMode><Probe /></StrictMode>));
    expect(run).toHaveBeenCalledTimes(2);
    act(() => root.unmount());
  });
});

describe('useLater', () => {
  it('runs only the newest job when a second one is asked before the first', () => {
    const first = vi.fn();
    const second = vi.fn();
    const view = mount(() => useLater(), {});
    view.seen.current.after(300, first);
    view.seen.current.after(300, second);
    wait(300);
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });

  it('waits for a frame and then a turn before afterPaint runs', () => {
    const run = vi.fn();
    const view = mount(() => useLater(), {});
    view.seen.current.afterPaint(run);
    wait(1);
    expect(run).not.toHaveBeenCalled();
    wait(100);
    expect(run).toHaveBeenCalledTimes(1);
  });

  it('drops the waiting job on cancel', () => {
    const run = vi.fn();
    const view = mount(() => useLater(), {});
    view.seen.current.after(300, run);
    view.seen.current.cancel();
    wait(300);
    expect(run).not.toHaveBeenCalled();
  });

  it('keeps a job asked from inside a job, and still clears it on unmount', () => {
    const run = vi.fn();
    const view = mount(() => useLater(), {});
    const later = view.seen.current;
    later.nextFrame(() => later.nextFrame(run));
    wait(100);
    expect(run).toHaveBeenCalledTimes(1);
    later.after(10, () => later.after(50, run));
    wait(20);
    view.unmount();
    wait(100);
    expect(run).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('leaves no timer or frame behind after unmount', () => {
    const run = vi.fn();
    const view = mount(() => useLater(), {});
    view.seen.current.afterPaint(run);
    view.unmount();
    wait(100);
    expect(run).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('useSearch', () => {
  it('keeps the last results until those of the settled words arrive, and drops a late answer to older words', async () => {
    const asked = new Map<string, (found: string) => void>();
    const search = (query: string) => new Promise<string>(resolve => asked.set(query, resolve));
    const view = mount(({ typed }: { typed: string }) => useSearch(typed, search), { typed: ' نور ' });
    await act(async () => { asked.get('نور')!('النور'); });
    expect(view.seen.current).toEqual({ query: 'نور', found: 'النور', waiting: false });
    view.rerender({ typed: 'نو' });
    wait(150);
    view.rerender({ typed: 'نوح' });
    wait(100);
    expect(view.seen.current).toEqual({ query: 'نور', found: 'النور', waiting: true });
    wait(50);
    await act(async () => { asked.get('نوح')!('نوح'); });
    await act(async () => { asked.get('نو')!('قديم'); });
    expect(view.seen.current).toEqual({ query: 'نوح', found: 'نوح', waiting: false });
  });

  it('shows nothing as soon as the field is cleared, and not the old results when typing starts again', async () => {
    const search = async (query: string) => query;
    const view = mount(({ typed }: { typed: string }) => useSearch(typed, search), { typed: 'نور' });
    await act(async () => {});
    view.rerender({ typed: '' });
    expect(view.seen.current).toEqual({ query: '', found: null, waiting: false });
    wait(150);
    view.rerender({ typed: 'نوح' });
    expect(view.seen.current).toEqual({ query: '', found: null, waiting: true });
  });

  it('leaves the page as it is while a text search has only a first letter or the article, and still opens a typed number', async () => {
    const search = async (query: string) => query;
    const view = mount(({ typed }: { typed: string }) => useTextSearch(typed, search), { typed: 'ا' });
    for (const typed of ['ا', 'ال']) {
      view.rerender({ typed });
      wait(150);
      expect(view.seen.current).toEqual({ query: '', found: null, waiting: false });
    }
    view.rerender({ typed: '7' });
    wait(150);
    await act(async () => {});
    expect(view.seen.current.found).toBe('7');
  });
});

describe('useLoaded', () => {
  it('shows nothing for a key until that key has loaded, and never an older key\'s value', async () => {
    const waiting = new Map<string, (value: string) => void>();
    const load = (key: string) => new Promise<string>(resolve => waiting.set(key, resolve));
    const view = mount(({ id }: { id: string | null }) => useLoaded(id, load), { id: 'a' as string | null });
    expect(view.seen.current).toBeNull();
    view.rerender({ id: 'b' });
    await act(async () => { waiting.get('a')!('A'); });
    expect(view.seen.current).toBeNull();
    await act(async () => { waiting.get('b')!('B'); });
    expect(view.seen.current).toBe('B');
    view.rerender({ id: null });
    expect(view.seen.current).toBeNull();
  });

  it('shows nothing for a key turned off and on again until the new read arrives', async () => {
    const waiting: ((value: string) => void)[] = [];
    const load = () => new Promise<string>(resolve => waiting.push(resolve));
    const view = mount(({ id }: { id: string | null }) => useLoaded(id, load), { id: 'a' as string | null });
    await act(async () => { waiting[0]('old'); });
    view.rerender({ id: null });
    view.rerender({ id: 'a' });
    expect(view.seen.current).toBeNull();
    await act(async () => { waiting[1]('new'); });
    expect(view.seen.current).toBe('new');
  });

  it('reports a failed read with its key', async () => {
    reported.length = 0;
    const view = mount(({ id }: { id: string }) => useLoaded(id, () => Promise.reject(new Error('gone'))), { id: 'kashshaf' });
    await act(async () => {});
    expect(reported).toEqual(['load kashshaf']);
    view.unmount();
  });
});

describe('useLiftInto', () => {
  it('keeps the parent slot holding the latest value and empties it when the child leaves', () => {
    const held = new Map<string, string | null>();
    const slot = { set: (id: string, value: string | null) => { held.set(id, value); } };
    const view = mount(({ value }: { value: string }) => useLiftInto(slot, value), { value: 'first' });
    view.rerender({ value: 'second' });
    expect([...held.values()]).toEqual(['second']);
    view.unmount();
    expect([...held.values()]).toEqual([null]);
  });
});

describe('useLoaded races', () => {
  it('drops a read of the same key that lands after the key was turned off and on', async () => {
    const waiting: ((value: string) => void)[] = [];
    const load = () => new Promise<string>(resolve => waiting.push(resolve));
    const view = mount(({ id }: { id: string | null }) => useLoaded(id, load), { id: 'a' as string | null });
    view.rerender({ id: null });
    view.rerender({ id: 'a' });
    await act(async () => { waiting[0]('late'); });
    expect(view.seen.current).toBeNull();
    await act(async () => { waiting[1]('fresh'); });
    expect(view.seen.current).toBe('fresh');
  });
});

describe('useOnLeave', () => {
  it('runs the latest callback once, when the screen closes', () => {
    const early = vi.fn();
    const late = vi.fn();
    const view = mount(({ leave }: { leave: () => void }) => useOnLeave(leave), { leave: early });
    view.rerender({ leave: late });
    expect(late).not.toHaveBeenCalled();
    view.unmount();
    expect(early).not.toHaveBeenCalled();
    expect(late).toHaveBeenCalledTimes(1);
  });
});

describe('useWindowEvent', () => {
  it('hears the event with the latest listener and stops hearing it after unmount', () => {
    const early = vi.fn();
    const late = vi.fn();
    const view = mount(({ listen }: { listen: () => void }) => useWindowEvent('message', listen), { listen: early });
    view.rerender({ listen: late });
    window.dispatchEvent(new MessageEvent('message', { data: 'x' }));
    expect(early).not.toHaveBeenCalled();
    expect(late).toHaveBeenCalledTimes(1);
    view.unmount();
    window.dispatchEvent(new MessageEvent('message', { data: 'y' }));
    expect(late).toHaveBeenCalledTimes(1);
  });
});

describe('useWhileOpen', () => {
  it('starts once while the screen is open and stops when it closes, whatever the screen redraws', () => {
    const log: string[] = [];
    const view = mount(({ at }: { at: number }) => useWhileOpen(() => { log.push(`start ${at}`); return () => log.push(`stop ${at}`); }), { at: 1 });
    view.rerender({ at: 2 });
    expect(log).toEqual(['start 1']);
    view.unmount();
    expect(log).toEqual(['start 1', 'stop 1']);
  });

  it('stops and starts again when one of its values changes, so a listener follows the thing it listens to', () => {
    const log: string[] = [];
    const view = mount(({ at }: { at: number }) => useWhileOpen(() => { log.push(`start ${at}`); return () => log.push(`stop ${at}`); }, [at]), { at: 1 });
    view.rerender({ at: 1 });
    view.rerender({ at: 2 });
    view.unmount();
    expect(log).toEqual(['start 1', 'stop 1', 'start 2', 'stop 2']);
  });

  it('under StrictMode stops the first start before starting again, so nothing is left listening twice', () => {
    const log: string[] = [];
    const Probe = () => { useWhileOpen(() => { log.push('start'); return () => log.push('stop'); }); return null; };
    const root = createRoot(document.createElement('div'));
    act(() => root.render(<StrictMode><Probe /></StrictMode>));
    expect(log).toEqual(['start', 'stop', 'start']);
    act(() => root.unmount());
    expect(log).toEqual(['start', 'stop', 'start', 'stop']);
  });
});

describe('useLatestRun', () => {
  it('keeps only the newest run live, so an older answer that comes late is dropped', () => {
    const view = mount(() => useLatestRun(), {});
    const first = view.seen.current();
    const second = view.seen.current();
    expect([first(), second()]).toEqual([false, true]);
  });

  it('drops every run when the screen closes, so nothing sets state after it', () => {
    const view = mount(() => useLatestRun(), {});
    const live = view.seen.current();
    view.unmount();
    expect(live()).toBe(false);
  });
});

describe('useLatest', () => {
  it('gives a handler the value of the last render, not the one it was made in', () => {
    const probe = mount(({ value }: { value: string }) => {
      const latest = useLatest(value);
      const [read] = useState(() => () => latest.current);
      return read;
    }, { value: 'first' });
    expect(probe.seen.current()).toBe('first');
    probe.rerender({ value: 'second' });
    expect(probe.seen.current()).toBe('second');
    probe.unmount();
  });

  it('keeps one box for the life of the component', () => {
    const probe = mount(({ value }: { value: number }) => useLatest(value), { value: 1 });
    const box = probe.seen.current;
    probe.rerender({ value: 2 });
    expect(probe.seen.current).toBe(box);
    expect(box.current).toBe(2);
    probe.unmount();
  });
});

describe('useCarried', () => {
  it('builds the first value from nothing, then each new one from the last when a dependency changes', () => {
    const steps: (string | undefined)[] = [];
    const probe = mount(({ day }: { day: number }) => useCarried([day], (previous?: string) => {
      steps.push(previous);
      return `${previous ?? ''}${day}`;
    }), { day: 1 });
    expect(probe.seen.current).toBe('1');
    probe.rerender({ day: 1 });
    expect(probe.seen.current).toBe('1');
    probe.rerender({ day: 2 });
    expect(probe.seen.current).toBe('12');
    expect(steps).toEqual([undefined, '1']);
    probe.unmount();
  });
});
