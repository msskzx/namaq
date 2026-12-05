import { useEffect } from 'react';
import { useLatest } from './hooks/useLatest';

const listeners = new Map<string, Set<() => void>>();

export function retapTab(tab: string) {
  listeners.get(tab)?.forEach(listener => listener());
}

export function useTabRetap(tab: string, onRetap: () => void) {
  const retapRef = useLatest(onRetap);
  useEffect(() => {
    const listener = () => retapRef.current();
    const set = listeners.get(tab) ?? new Set();
    set.add(listener);
    listeners.set(tab, set);
    return () => { set.delete(listener); };
  }, [tab, retapRef]);
}
