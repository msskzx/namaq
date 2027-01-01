import { AppState } from 'react-native';
import { useIsFocused } from 'expo-router';
import { useOnChange } from './useOnChange';
import { useWhileOpen } from './useWhileOpen';
import { useLatest } from './useLatest';

export function useOnHidden(hide: () => void) {
  const focused = useIsFocused();
  const latest = useLatest(hide);
  useOnChange([focused], () => { if (!focused) hide(); });
  useWhileOpen(() => {
    const listener = AppState.addEventListener('change', state => { if (state === 'background') latest.current(); });
    return () => listener.remove();
  });
}
