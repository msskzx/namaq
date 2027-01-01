import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { beforeEach, expect, it, vi } from 'vitest';
import { useOnHidden } from './useOnHidden';

const phone = vi.hoisted(() => ({ focused: true, listeners: new Set<(state: string) => void>() }));
vi.mock('expo-router', () => ({ useIsFocused: () => phone.focused }));
vi.mock('react-native', () => ({ AppState: { addEventListener: (_: string, listener: (state: string) => void) => {
  phone.listeners.add(listener);
  return { remove: () => phone.listeners.delete(listener) };
} } }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const hide = vi.fn();
function Mushaf() { useOnHidden(hide); return null; }
const open = () => {
  const root = createRoot(document.createElement('div'));
  const draw = () => act(() => root.render(<Mushaf />));
  draw();
  return { draw, close: () => act(() => root.unmount()) };
};
const becomes = (state: string) => act(() => phone.listeners.forEach(listener => listener(state)));

beforeEach(() => { phone.focused = true; hide.mockClear(); });

it('hides when the phone is locked, and not while a system dialog is in front', () => {
  const page = open();
  becomes('inactive');
  expect(hide).not.toHaveBeenCalled();
  becomes('background');
  expect(hide).toHaveBeenCalledTimes(1);
  page.close();
});

it('hides when another page covers it', () => {
  const page = open();
  phone.focused = false;
  page.draw();
  expect(hide).toHaveBeenCalledTimes(1);
  page.close();
  expect(phone.listeners.size).toBe(0);
});
