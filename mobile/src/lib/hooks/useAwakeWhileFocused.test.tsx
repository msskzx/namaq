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

beforeEach(() => { calls.length = 0; focus.on = true; });

describe('useAwakeWhileFocused', () => {
  it('holds the screen awake while focused and lets go on blur', () => {
    const view = mount('mushaf-reader');
    expect(calls).toEqual(['on:mushaf-reader']);
    focus.on = false;
    view.rerender();
    expect(calls).toEqual(['on:mushaf-reader', 'off:mushaf-reader']);
    focus.on = true;
    view.rerender();
    expect(calls).toEqual(['on:mushaf-reader', 'off:mushaf-reader', 'on:mushaf-reader']);
    view.unmount();
    expect(calls.at(-1)).toBe('off:mushaf-reader');
  });

  it('never takes the lock for a screen mounted behind another tab', () => {
    focus.on = false;
    const view = mount('book-reader');
    view.unmount();
    expect(calls).toEqual([]);
  });

  it('lets go when the focused screen unmounts', () => {
    const view = mount('book-reader');
    view.unmount();
    expect(calls).toEqual(['on:book-reader', 'off:book-reader']);
  });

  it('does not take the lock again on a plain re-render', () => {
    const view = mount('book-reader');
    view.rerender();
    view.rerender();
    expect(calls).toEqual(['on:book-reader']);
  });
});
