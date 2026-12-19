import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAwakeWhileFocused } from './useAwakeWhileFocused';

const calls = vi.hoisted(() => [] as string[]);
const focus = vi.hoisted(() => ({ on: true }));
vi.mock('expo-keep-awake', () => ({
  activateKeepAwakeAsync: async (tag: string) => { calls.push(`on:${tag}`); },
  deactivateKeepAwake: async (tag: string) => { calls.push(`off:${tag}`); },
}));
vi.mock('expo-router', () => ({ useIsFocused: () => focus.on }));
vi.mock('@shared/errors', () => ({ reportError: () => {} }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function Probe({ tag }: { tag: string }) { useAwakeWhileFocused(tag); return null; }

function mount(tag: string) {
  const root: Root = createRoot(document.createElement('div'));
  act(() => root.render(<Probe tag={tag} />));
  return { rerender: () => act(() => root.render(<Probe tag={tag} />)), unmount: () => act(() => root.unmount()) };
}

const plain = () => calls.map(call => call.slice(0, call.lastIndexOf(':')));

beforeEach(() => { calls.length = 0; focus.on = true; });

describe('useAwakeWhileFocused', () => {
  it('holds the screen awake while focused and lets go on blur', () => {
    const view = mount('mushaf-reader');
    expect(plain()).toEqual(['on:mushaf-reader']);
    focus.on = false;
    view.rerender();
    expect(plain()).toEqual(['on:mushaf-reader', 'off:mushaf-reader']);
    focus.on = true;
    view.rerender();
    expect(plain()).toEqual(['on:mushaf-reader', 'off:mushaf-reader', 'on:mushaf-reader']);
    view.unmount();
    expect(plain().at(-1)).toBe('off:mushaf-reader');
  });

  it('never takes the lock for a screen mounted behind another tab', () => {
    focus.on = false;
    const view = mount('book-reader');
    view.unmount();
    expect(plain()).toEqual([]);
  });

  it('lets go when the focused screen unmounts', () => {
    const view = mount('book-reader');
    view.unmount();
    expect(plain()).toEqual(['on:book-reader', 'off:book-reader']);
  });

  it('does not take the lock again on a plain re-render', () => {
    const view = mount('book-reader');
    view.rerender();
    view.rerender();
    expect(plain()).toEqual(['on:book-reader']);
  });

  it('keeps the lock of a reader that took focus when the one it covered lets go', () => {
    const tab = mount('mushaf-reader');
    const pushed = mount('mushaf-reader');
    focus.on = false;
    tab.rerender();
    const [tabOn, pushedOn, tabOff] = calls;
    const tabTag = tabOn.slice('on:'.length);
    const pushedTag = pushedOn.slice('on:'.length);
    expect(tabTag.startsWith('mushaf-reader:')).toBe(true);
    expect(pushedTag.startsWith('mushaf-reader:')).toBe(true);
    expect(pushedTag).not.toBe(tabTag);
    expect(tabOff).toBe(`off:${tabTag}`);
    expect(calls).not.toContain(`off:${pushedTag}`);
    focus.on = true;
    pushed.unmount();
    expect(calls.at(-1)).toBe(`off:${pushedTag}`);
    tab.unmount();
    expect(calls.filter(call => call === `off:${pushedTag}`)).toHaveLength(1);
  });
});
