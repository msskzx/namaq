import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';
import { plainKey, useKeys, type KeyPress } from './useKeys';

vi.mock('react-native', () => ({ Platform: { OS: 'web' } }));


(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('useKeys', () => {
  it('reports keys, marks typing in a field, and prevents the handled ones', () => {
    const seen: KeyPress[] = [];
    const Probe = () => { useKeys(press => { seen.push(press); return press.key === 'ArrowLeft'; }); return null; };
    const root = createRoot(document.createElement('div'));
    act(() => root.render(<Probe />));
    const arrow = new KeyboardEvent('keydown', { key: 'ArrowLeft', cancelable: true });
    window.dispatchEvent(arrow);
    const field = document.createElement('input');
    document.body.append(field);
    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true, cancelable: true }));
    expect(seen.map(press => [press.key, press.typing])).toEqual([['ArrowLeft', false], ['a', true]]);
    expect(arrow.defaultPrevented).toBe(true);
    act(() => root.unmount());
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    expect(seen).toHaveLength(2);
  });

  it('plainKey holds only for an unmodified key outside a field', () => {
    const base = { key: 'ArrowLeft', meta: false, ctrl: false, alt: false, typing: false };
    expect(plainKey(base)).toBe(true);
    expect(plainKey({ ...base, meta: true })).toBe(false);
    expect(plainKey({ ...base, typing: true })).toBe(false);
  });
});
