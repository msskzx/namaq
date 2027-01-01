import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const TOP_BAR = 52;

export function useTopBarSpace() {
  return useSafeAreaInsets().top + TOP_BAR;
}
