import { useState } from 'react';
import { useRootNavigationState } from 'expo-router';
import { useOnChange } from './hooks/useOnChange';

type NavState = { index?: number; routes: readonly { key?: string; state?: NavState }[] };

export function leafKey(state: NavState | undefined): string | undefined {
  if (!state?.routes.length) return undefined;
  const route = state.routes[state.index ?? state.routes.length - 1];
  return route.state ? leafKey(route.state) ?? route.key : route.key;
}

export const useLeafKey = () => leafKey(useRootNavigationState() as NavState | undefined);

export function useCloseOnLeave(onClose: () => void) {
  const key = useLeafKey();
  const [start] = useState(key);
  useOnChange([key], () => { if (key !== start) onClose(); });
}
