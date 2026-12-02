import { useSyncExternalStore } from 'react';
import { useWhileOpen } from './hooks/useWhileOpen';

let owners = 0;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(listener => listener());
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
const read = () => owners > 0;

export const useListenBarOwned = () => useSyncExternalStore(subscribe, read, read);

export function useOwnListenBar(own: boolean) {
  useWhileOpen(() => {
    if (!own) return;
    owners += 1;
    emit();
    return () => { owners -= 1; emit(); };
  }, [own]);
}
