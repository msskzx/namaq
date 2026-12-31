import { useSyncExternalStore } from 'react';
import { useOnChange } from './useOnChange';
import { useOnLeave } from './useOnLeave';

type Store<T> = { read: () => T; subscribe: (listener: () => void) => () => void };

export function heldStore<T>(store: Store<T>) {
  let holds = 0;
  let held: T;
  const listeners = new Set<() => void>();
  const hold = () => { if (!holds) held = store.read(); holds++; };
  const release = () => { holds--; if (!holds) listeners.forEach(listener => listener()); };
  const read = () => (holds ? held : store.read());
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    const leave = store.subscribe(listener);
    return () => { listeners.delete(listener); leave(); };
  };
  return {
    read, hold, release,
    useValue: () => useSyncExternalStore(subscribe, read),
    useHold: () => { useOnChange([], hold); useOnLeave(release); },
  };
}
