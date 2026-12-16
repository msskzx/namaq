import { useSyncExternalStore } from 'react';
import { AccessibilityInfo } from 'react-native';
import { reportError } from '@shared/errors';

let reading = false;
const listeners = new Set<() => void>();
const set = (next: boolean) => { if (next === reading) return; reading = next; listeners.forEach(listener => listener()); };
AccessibilityInfo.isScreenReaderEnabled?.().then(set, (error: unknown) => reportError('screen reader: read', error));

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  const sub = AccessibilityInfo.addEventListener?.('screenReaderChanged', set);
  return () => { listeners.delete(listener); sub?.remove(); };
};
const read = () => reading;

export function useScreenReader(): boolean {
  return useSyncExternalStore(subscribe, read, read);
}
