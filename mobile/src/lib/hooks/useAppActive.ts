import { useSyncExternalStore } from 'react';
import { AppState } from 'react-native';

const subscribe = (listener: () => void) => { const sub = AppState.addEventListener('change', listener); return () => sub.remove(); };
const read = () => AppState.currentState !== 'background' && AppState.currentState !== 'inactive';

export function useAppActive(): boolean {
  return useSyncExternalStore(subscribe, read, read);
}
