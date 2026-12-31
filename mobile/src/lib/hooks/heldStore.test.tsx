import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { heldStore } from './heldStore';

it('does not redraw its readers while a picker is open, and gives them the last choice when it closes', () => {
  let value = 0;
  const listeners = new Set<() => void>();
  const store = { read: () => value, subscribe: (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; } };
  const pick = (next: number) => act(() => { value = next; listeners.forEach(listener => listener()); });
  const held = heldStore(store);
  const drawn = vi.fn();
  function Feed() { drawn(held.useValue()); return null; }
  function Picker() { held.useHold(); return null; }
  const root = createRoot(document.createElement('div'));
  act(() => root.render(<><Feed /><Picker /></>));
  drawn.mockClear();
  pick(1);
  pick(2);
  expect(drawn).not.toHaveBeenCalled();
  act(() => root.render(<><Feed /></>));
  expect(drawn).toHaveBeenLastCalledWith(2);
  act(() => root.unmount());
});
